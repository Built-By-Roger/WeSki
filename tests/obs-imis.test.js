// SLF IMIS stations (worker/obs/imis.js, issue #555), read from recorded answers (tests/fixtures/forecast/obs/imis-*.json).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { imis } from '../worker/obs/imis.js';
import { combine } from '../worker/obs/index.js';
import { pickStation, historyWindow, HOUR } from '../worker/obs/common.js';

const fx = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/imis-${name}.json`, import.meta.url), 'utf8')).body;
const NOW = Date.UTC(2026, 11, 17, 3, 20);
const BASE = 'https://measurement-api.slf.ch/public/api/imis';

/** A stub io answering from the fixtures; a station without a gauge answers 404 for precipitation, as the API does. */
function stubIo() {
  const calls = [];
  const answers = {
    [`${BASE}/station/ZER2/measurements?period_in_days=7`]: fx('zer2-measurements'),
    [`${BASE}/station/ZER2/measurements-precipitation?period_in_days=7`]: fx('zer2-precipitation'),
    [`${BASE}/station/ZER1/measurements?period_in_days=7`]: fx('zer1-measurements'),
    [`${BASE}/stations`]: fx('stations'),
    [`${BASE}/measurements`]: fx('measurements-all'),
    [`${BASE}/measurements-precipitation`]: fx('precipitation-all'),
  };
  const io = {
    env: {},
    json: async (url, ttl) => {
      calls.push({ url, ttl });
      if (!(url in answers)) throw new Error('weather source 404');
      return structuredClone(answers[url]);
    },
    text: async () => { throw new Error('not used'); },
  };
  return { io, calls };
}

const ZER2 = { id: 'ZER2', lat: 46.0421771157, lon: 7.7274051006, alt: 2752, km: 1.2, gap: -100, rr: true };
const ZER1 = { id: 'ZER1', lat: 46.0536592487, lon: 7.7363289398, alt: 3345, rr: false };

/** The fixture's values for the hour starting at `ms`: the 30-minute values stamped ms + 30 min and ms + 60 min. */
function rawHour(rows, ms) {
  const want = [ms + 30 * 60e3, ms + HOUR];
  return rows.filter((r) => want.includes(Date.parse(r.measure_date)));
}

describe('IMIS hourly', () => {
  it('turns 30-minute values into hours: mean temperature and wind, highest gust, last depth, height corrected', async () => {
    const { io } = stubIo();
    const site = { lat: 46.04, lon: 7.73, alt: 2852 }; // 100 m above the station
    const rows = await imis.hourly(ZER2, site, NOW, io);
    const { from, to } = historyWindow(NOW);
    expect(rows[0].ms).toBeGreaterThanOrEqual(from);
    expect(rows.at(-1).ms).toBe(to);
    rows.slice(1).forEach((r, i) => expect(r.ms).toBeGreaterThan(rows[i].ms));
    const ms = Date.UTC(2026, 11, 16, 10);
    const raw = rawHour(fx('zer2-measurements'), ms);
    expect(raw).toHaveLength(2);
    const r = rows.find((x) => x.ms === ms);
    const ta = (raw[0].TA_30MIN_MEAN + raw[1].TA_30MIN_MEAN) / 2;
    expect(r.t).toBeCloseTo(Math.round((ta - 100 * 0.0065) * 10) / 10, 5);
    expect(r.wind).toBeCloseTo(Math.round(((raw[0].VW_30MIN_MEAN + raw[1].VW_30MIN_MEAN) / 2) * 10) / 10, 5);
    expect(r.gust).toBeCloseTo(Math.round(Math.max(raw[0].VW_30MIN_MAX, raw[1].VW_30MIN_MAX) * 10) / 10, 5);
    expect(r.depth).toBeCloseTo(Math.round(raw[1].HS * 10) / 10, 5);
    expect(r).toMatchObject({ src: 'imis', model: 'obs:ZER2', issued: ms + HOUR, km: 1.2, gap: -100, vis: null, code: null });
    expect(r.feels).toBeLessThanOrEqual(r.t);
  });

  it('never takes snow or rain from the unheated gauge, so no hour counts as measured snowfall', async () => {
    const { io, calls } = stubIo();
    for (const station of [ZER2, ZER1, { ...ZER1, rr: undefined }]) {
      const rows = await imis.hourly(station, { lat: 46.05, lon: 7.74, alt: 3000 }, NOW, io);
      expect(rows.length).toBeGreaterThan(90);
      for (const r of rows) {
        expect([r.snow, r.rain]).toEqual([null, null]);
        expect(r.t).not.toBeNull();
      }
      expect(combine([rows]).some((r) => r.snowMeasured)).toBe(false);
    }
    expect(calls.some((c) => c.url.includes('precipitation'))).toBe(false);
    expect(fx('zer2-precipitation').some((r) => r.RR_10MIN_SUM > 0)).toBe(true); // the gauge did report
  });

  it('uses one request, cached for 30 minutes', async () => {
    const { io, calls } = stubIo();
    await imis.hourly(ZER2, { lat: 46.04, lon: 7.73, alt: 2752 }, NOW, io);
    expect(calls).toHaveLength(imis.maxUrls.hourly);
    expect(calls.every((c) => c.ttl === 1800)).toBe(true);
  });
});

describe('IMIS depth', () => {
  it('gives the latest snow depth, when, and the change over 24 hours', async () => {
    const { io, calls } = stubIo();
    const d = await imis.depth(ZER2, NOW, io);
    const rows = fx('zer2-measurements');
    const last = rows.at(-1);
    const before = rows.find((r) => Date.parse(r.measure_date) === Date.parse(last.measure_date) - 24 * HOUR);
    expect(d).toEqual({ cm: Math.round(last.HS * 10) / 10, at: Date.parse('2026-12-17T03:00:00Z'), change24h: Math.round((last.HS - before.HS) * 10) / 10 });
    expect(calls).toHaveLength(1);
    expect(await imis.depth(ZER1, NOW, io)).toBeNull(); // a wind station has no HS
    expect(await imis.depth(ZER2, NOW + 12 * HOUR, io)).toBeNull(); // too old to be today's depth
  });
});

describe('IMIS stations', () => {
  it('lists the stations with what each measures, and pickStation finds the mountain stations near Zermatt and Verbier', async () => {
    const { io } = stubIo();
    const list = await imis.listStations(io);
    expect(list.length).toBe(fx('stations').length);
    const zer2 = list.find((s) => s.id === 'ZER2');
    expect(zer2).toMatchObject({ name: 'Triftchumme', alt: 2752, hourly: true, depth: true, rr: true });
    expect(list.find((s) => s.id === 'ZER1')).toMatchObject({ hourly: true, depth: false, rr: false });
    for (const s of list) expect(s.id).toMatch(/^[A-Za-z0-9:_.-]{1,40}$/);
    const opt = imis.window;
    // Zermatt's catalog summit (Klein Matterhorn, 3,874 m) has no IMIS station within 400 m of its height
    expect(pickStation(list, { lat: 45.9243, lon: 7.7338, alt: 3874 }, opt)).toBeNull();
    // the Gornergrat (3,100 m): Gornergratsee, 2,953 m
    expect(pickStation(list, { lat: 45.9836, lon: 7.7859, alt: 3100 }, { ...opt, want: 'depth' })).toMatchObject({ id: 'GOR2' });
    // Verbier's summit (Mont Fort, 3,299 m): La Cassorte (3,300 m, 10.3 km) beats Pointe de Boveire (88 m lower, 11.3 km)
    expect(pickStation(list, { lat: 46.0801, lon: 7.3184, alt: 3299 }, opt)).toMatchObject({ id: 'ARO1', gap: 1, km: 10.3 });
  });

  it('accepts a plain fetchText function, as the offline station builder passes', async () => {
    const answers = { [`${BASE}/stations`]: fx('stations'), [`${BASE}/measurements`]: fx('measurements-all'), [`${BASE}/measurements-precipitation`]: fx('precipitation-all') };
    const list = await imis.listStations(async (url) => JSON.stringify(answers[url]));
    expect(list.filter((s) => s.depth).length).toBeGreaterThan(10);
  });

  it('covers Switzerland only and needs no key', () => {
    expect(imis.covers(46.02, 7.75)).toBe(true);
    expect(imis.covers(45.06, 6.03)).toBe(false); // Alpe d'Huez
    expect(imis.needsSecret).toBeNull();
    expect(imis.window).toEqual({ maxKm: 15, maxGapM: 400 });
  });
});
