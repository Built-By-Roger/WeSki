// MeteoSwiss SwissMetNet stations (worker/obs/smn.js, issue #555), read from recorded files
// (tests/fixtures/forecast/obs/smn-*.json).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { smn, stampMs, parseHourly } from '../worker/obs/smn.js';
import { pickStation, historyWindow, HOUR } from '../worker/obs/common.js';

const fx = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/smn-${name}.json`, import.meta.url), 'utf8')).body;
const NOW = Date.UTC(2026, 11, 17, 3, 40);
const BASE = 'https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn';

function stubIo({ recentFails = false } = {}) {
  const calls = [];
  const answers = {
    [`${BASE}/zer/ogd-smn_zer_h_now.csv`]: fx('zer-h_now'),
    [`${BASE}/zer/ogd-smn_zer_h_recent.csv`]: fx('zer-h_recent-tail'),
    [`${BASE}/gor/ogd-smn_gor_h_now.csv`]: fx('gor-h_now'),
    [`${BASE}/gor/ogd-smn_gor_h_recent.csv`]: fx('gor-h_recent-tail'),
    [`${BASE}/ogd-smn_meta_stations.csv`]: fx('meta_stations'),
    [`${BASE}/ogd-smn_meta_datainventory.csv`]: fx('meta_datainventory'),
  };
  const io = {
    env: {},
    json: async () => { throw new Error('not used'); },
    text: async (url, ttl, headers) => {
      calls.push({ url, ttl, headers });
      if (recentFails && url.includes('_recent')) throw new Error('weather source 503');
      if (!(url in answers)) throw new Error('weather source 404');
      return answers[url];
    },
  };
  return { io, calls };
}

const ZER = { id: 'ZER', lat: 46.029272, lon: 7.752433, alt: 1638, km: 0.5, gap: 18 };
const GOR = { id: 'GOR', lat: 45.983644, lon: 7.785944, alt: 3129 };

/** The fields of the row stamped `stamp` ("16.12.2026 11:00") in a fixture, by column name. */
function rawRow(name, stamp) {
  const header = fx('zer-h_now').split('\n')[0].split(';');
  const line = fx(name).split('\n').find((l) => l.split(';')[1] === stamp);
  return Object.fromEntries(line.split(';').map((v, i) => [header[i], v]));
}

describe('SwissMetNet hourly', () => {
  it('reads the hour from the row stamped at its end, corrected to the site height', async () => {
    const { io } = stubIo();
    const site = { lat: 46.02, lon: 7.75, alt: 1538 }; // 100 m below the station
    const rows = await smn.hourly(ZER, site, NOW, io);
    const { from, to } = historyWindow(NOW);
    expect(rows[0].ms).toBe(from);
    expect(rows.at(-1).ms).toBe(to);
    expect(rows).toHaveLength(96); // every hour of the window, from the recent tail and today's file
    rows.slice(1).forEach((r, i) => expect(r.ms - rows[i].ms).toBe(HOUR));
    const raw = rawRow('zer-h_recent-tail', '16.12.2026 11:00');
    const r = rows.find((x) => x.ms === Date.UTC(2026, 11, 16, 10));
    expect(r.t).toBeCloseTo(Math.round((Number(raw.tre200h0) + 0.65) * 10) / 10, 5);
    expect(r.wind).toBe(Number(raw.fkl010h0));
    expect(r.gust).toBe(Math.max(Number(raw.fkl010h1), r.wind));
    expect(r.depth).toBe(Number(raw.htoauths));
    expect(r).toMatchObject({ src: 'smn', model: 'obs:ZER', issued: Date.UTC(2026, 11, 16, 11), km: 0.5, gap: 18, vis: null, code: null });
    // today's hours come from the now file: the hour 02:00 to 03:00 is the row stamped 03:00
    const today = rawRow('zer-h_now', '17.12.2026 03:00');
    expect(rows.at(-1).wind).toBe(Number(today.fkl010h0));
  });

  it('splits measured precipitation by the station temperature; a measured 0 stays 0', async () => {
    const { io } = stubIo();
    const rows = await smn.hourly(ZER, { lat: 46.03, lon: 7.75, alt: 1638 }, NOW, io);
    // stamped 13.12.2026 19:00: 0.3 mm at -1.3 °C
    expect(rows.find((x) => x.ms === Date.UTC(2026, 11, 13, 18))).toMatchObject({ t: -1.3, snow: 0.3, rain: 0 });
    expect(rows.find((x) => x.ms === Date.UTC(2026, 11, 16, 10))).toMatchObject({ snow: 0, rain: 0 });
  });

  it('keeps snow, rain and depth null at a station that does not measure them (Gornergrat)', async () => {
    const { io } = stubIo();
    const rows = await smn.hourly(GOR, { lat: 45.98, lon: 7.79, alt: 3129 }, NOW, io);
    expect(rows.length).toBe(96);
    for (const r of rows) {
      expect([r.snow, r.rain, r.depth]).toEqual([null, null, null]);
      expect(r.t).not.toBeNull();
    }
  });

  it('uses two requests: the now file for 30 minutes and the last 40 KB of the recent file for an hour', async () => {
    const { io, calls } = stubIo();
    await smn.hourly(ZER, { lat: 46.03, lon: 7.75, alt: 1638 }, NOW, io);
    expect(calls).toHaveLength(2);
    expect(calls[0]).toMatchObject({ url: `${BASE}/zer/ogd-smn_zer_h_now.csv`, ttl: 1800 });
    expect(calls[1]).toMatchObject({ url: `${BASE}/zer/ogd-smn_zer_h_recent.csv`, ttl: 3600, headers: { range: 'bytes=-40000' } });
  });

  it('still gives today\'s hours when the recent file fails', async () => {
    const { io } = stubIo({ recentFails: true });
    const rows = await smn.hourly(ZER, { lat: 46.03, lon: 7.75, alt: 1638 }, NOW, io);
    // the now file's rows stamped 00:00 to 03:00 are the hours from 23:00 to 02:00
    expect(rows.map((r) => r.ms)).toEqual([Date.UTC(2026, 11, 16, 23), Date.UTC(2026, 11, 17, 0), Date.UTC(2026, 11, 17, 1), Date.UTC(2026, 11, 17, 2)]);
  });

  it('reads the time stamps as UTC and skips cut lines', () => {
    expect(stampMs('17.12.2026 03:00')).toBe(Date.UTC(2026, 11, 17, 3));
    expect(Number.isNaN(stampMs('2026-12-17'))).toBe(true);
    const header = fx('zer-h_now').split('\n')[0];
    expect(parseHourly(header, ';0;0.03;;;\n').size).toBe(0);
  });
});

describe('SwissMetNet depth', () => {
  it('gives the latest hourly snow depth, when, and the change over 24 hours', async () => {
    const { io, calls } = stubIo();
    const d = await smn.depth(ZER, NOW, io);
    const now = rawRow('zer-h_now', '17.12.2026 03:00'), before = rawRow('zer-h_recent-tail', '16.12.2026 03:00');
    expect(d).toEqual({ cm: Number(now.htoauths), at: Date.UTC(2026, 11, 17, 3), change24h: Number(now.htoauths) - Number(before.htoauths) });
    expect(calls).toHaveLength(2);
    expect(await smn.depth(GOR, NOW, io)).toBeNull();
  });
});

describe('SwissMetNet stations', () => {
  it('lists stations with WGS84 position, height and what they measure; pickStation on Zermatt', async () => {
    const { io } = stubIo();
    const list = await smn.listStations(io);
    expect(list.length).toBe(11);
    expect(list.find((s) => s.id === 'ZER')).toEqual({ id: 'ZER', name: 'Zermatt', lat: 46.029272, lon: 7.752433, alt: 1638, hourly: true, depth: true });
    expect(list.find((s) => s.id === 'GOR')).toMatchObject({ alt: 3129, hourly: true, depth: false });
    // Zermatt's catalog sites: the summit (3,874 m) and the base on the Cervinia side are both out of the window
    expect(pickStation(list, { lat: 45.9243, lon: 7.7338, alt: 3874 }, smn.window)).toBeNull();
    expect(pickStation(list, { lat: 45.8882, lon: 7.624, alt: 1558 }, smn.window)).toBeNull();
    // the village (1,620 m) gets the Zermatt station, depth included
    expect(pickStation(list, { lat: 46.02, lon: 7.748, alt: 1620 }, { ...smn.window, want: 'depth' })).toMatchObject({ id: 'ZER', gap: 18 });
    const fn = await smn.listStations(async (url) => io.text(url));
    expect(fn).toEqual(list);
  });

  it('covers Switzerland only and needs no key', () => {
    expect(smn.covers(46.02, 7.75)).toBe(true);
    expect(smn.covers(47.27, 11.39)).toBe(false); // Innsbruck
    expect(smn.needsSecret).toBeNull();
    expect(smn.window).toEqual({ maxKm: 15, maxGapM: 400 });
  });
});
