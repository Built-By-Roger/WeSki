import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { frost, observationsUrl } from '../worker/obs/frost.js';
import { pickStation, historyWindow, HOUR } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}`, import.meta.url), 'utf8'));
const OBS = fixture('frost-observations.json');
const SOURCES = fixture('frost-sources.json');
const NOW = Date.parse('2026-12-17T12:20:00Z');
const STATION = { id: 'SN18700', name: 'OSLO - BLINDERN', lat: 59.9423, lon: 10.72, alt: 94, hourly: true, depth: true, km: 3.2, gap: -400 };
const SITE = { lat: 59.95, lon: 10.75, alt: 494 };
const at = (s) => Date.parse(s);

function stubIo(env = {}) {
  const calls = [];
  const answer = (url) => {
    if (url.includes('/observations/')) return OBS.body;
    if (url.includes('elements=air_temperature')) return SOURCES.body.airTemperature;
    if (url.includes('elements=surface_snow_thickness')) return SOURCES.body.snowDepth;
    return SOURCES.body.all;
  };
  return {
    calls, env,
    json: async (url, ttl, headers) => { calls.push({ url, ttl, headers }); return answer(url); },
    text: async (url, ttl, headers) => { calls.push({ url, ttl, headers }); return JSON.stringify(answer(url)); },
  };
}

describe('Frost adapter: off without FROST_CLIENT_ID', () => {
  it('returns nothing and makes no request without the secret', async () => {
    for (const env of [{}, { FROST_CLIENT_ID: '' }, { FROST_CLIENT_ID: '   ' }]) {
      const io = stubIo(env);
      expect(await frost.hourly(STATION, SITE, NOW, io)).toEqual([]);
      expect(await frost.depth(STATION, NOW, io)).toBeNull();
      expect(await frost.listStations(io)).toEqual([]);
      expect(io.calls).toHaveLength(0);
    }
    expect(frost.needsSecret).toBe('FROST_CLIENT_ID');
  });
});

describe('Frost adapter: requests', () => {
  it('sends basic auth with the client ID and an empty password, one request per call', async () => {
    const io = stubIo({ FROST_CLIENT_ID: 'test-key' });
    await frost.hourly(STATION, SITE, NOW, io);
    expect(io.calls).toHaveLength(1);
    expect(io.calls[0].headers).toEqual({ authorization: `Basic ${Buffer.from('test-key:').toString('base64')}` });
    const u = new URL(io.calls[0].url);
    expect(u.origin + u.pathname).toBe('https://frost.met.no/observations/v0.jsonld');
    expect(u.searchParams.get('sources')).toBe('SN18700');
    expect(u.searchParams.get('elements').split(',')).toEqual(['air_temperature', 'sum(precipitation_amount PT1H)', 'wind_speed', 'max(wind_speed_of_gust PT1H)', 'surface_snow_thickness']);
    expect(io.calls[0].url).not.toContain('+');
    // stamps from the end of the first history hour to the end of the last one, Frost's [t0, t1)
    const { from, to } = historyWindow(NOW);
    expect(u.searchParams.get('referencetime')).toBe(`${new Date(from + HOUR).toISOString().replace('.000', '')}/${new Date(to + 2 * HOUR).toISOString().replace('.000', '')}`);
    await frost.depth(STATION, NOW, io);
    expect(io.calls).toHaveLength(2);
    expect(io.calls[1].url).toBe(io.calls[0].url); // the same URL: a cache hit in the Worker
    expect(observationsUrl('SN18700', NOW)).toBe(io.calls[0].url);
  });

  it('treats 412 (no time series) as no data and passes other errors on', async () => {
    const io = { env: { FROST_CLIENT_ID: 'test-key' }, json: async () => { throw new Error('weather source 412'); } };
    expect(await frost.hourly(STATION, SITE, NOW, io)).toEqual([]);
    expect(await frost.depth(STATION, NOW, io)).toBeNull();
    const bad = { env: { FROST_CLIENT_ID: 'test-key' }, json: async () => { throw new Error('weather source 500'); } };
    await expect(frost.hourly(STATION, SITE, NOW, bad)).rejects.toThrow('500');
  });
});

describe('Frost adapter: parsing (fixture constructed from the documented format)', () => {
  it('puts each value stamped T into the hour ending at T, oldest first, inside the history window only', async () => {
    const rows = await frost.hourly(STATION, SITE, NOW, stubIo({ FROST_CLIENT_ID: 'test-key' }));
    expect(rows.map((r) => new Date(r.ms).toISOString())).toEqual([
      '2026-12-16T05:00:00.000Z', // daily depth, referenceTime 2026-12-16T00 + timeOffset PT6H
      '2026-12-16T11:00:00.000Z',
      '2026-12-17T08:00:00.000Z',
      '2026-12-17T09:00:00.000Z',
      '2026-12-17T10:00:00.000Z',
      '2026-12-17T11:00:00.000Z',
    ]); // the stamp 2026-12-13T12:00 belongs to the hour before the window and is left out
    const { from, to } = historyWindow(NOW);
    expect(rows.every((r) => r.ms >= from && r.ms <= to)).toBe(true);
  });

  it('reads the real numbers, corrects the temperature to the site and keeps missing values null', async () => {
    const rows = await frost.hourly(STATION, SITE, NOW, stubIo({ FROST_CLIENT_ID: 'test-key' }));
    const row = (s) => rows.find((r) => r.ms === at(s));
    const r8 = row('2026-12-17T08:00:00Z');
    expect(r8.t).toBeCloseTo(-4.2 - 400 * 0.0065, 5); // 94 m station, 494 m site
    expect(r8).toMatchObject({ snow: 0.8, rain: 0, wind: 3.1, gust: 7.4, depth: 44, vis: null, code: null, src: 'frost', model: 'obs:SN18700', km: 3.2, gap: -400 });
    expect(r8.issued).toBe(at('2026-12-17T09:00:00Z'));
    const r9 = row('2026-12-17T09:00:00Z');
    expect(r9).toMatchObject({ snow: null, rain: null, gust: null, depth: null, wind: 4 }); // the gust had qualityCode 6 (model data): dropped
    const r10 = row('2026-12-17T10:00:00Z');
    expect(r10).toMatchObject({ snow: 0, rain: 1.2, depth: null, wind: null, gust: null }); // 0.4 °C: rain; depth −3 = not measurable
    const r11 = row('2026-12-17T11:00:00Z');
    expect(r11).toMatchObject({ snow: 0, rain: 0, depth: 45 }); // a measured 0 mm stays 0
    const d = row('2026-12-16T05:00:00Z');
    expect(d).toMatchObject({ t: null, snow: null, rain: null, wind: null, depth: 40 });
  });

  it('gives the newest snow depth and the change from 24 h earlier', async () => {
    expect(await frost.depth(STATION, NOW, stubIo({ FROST_CLIENT_ID: 'test-key' }))).toEqual({ cm: 45, at: at('2026-12-17T12:00:00Z'), change24h: 3 });
  });

  it('reads −1 (no snow or partial cover) as 0 cm', async () => {
    const body = { data: [{ sourceId: 'SN18700:0', referenceTime: '2026-12-17T11:00:00.000Z', observations: [{ elementId: 'surface_snow_thickness', value: -1, unit: 'cm', timeOffset: 'PT0H', timeResolution: 'PT1H', qualityCode: 2 }] }] };
    const io = { env: { FROST_CLIENT_ID: 'test-key' }, json: async () => body };
    expect((await frost.depth(STATION, NOW, io)).cm).toBe(0);
  });
});

describe('Frost adapter: stations', () => {
  it('lists the stations with position and height, marks hourly and depth, and pickStation chooses from them', async () => {
    const io = stubIo({ FROST_CLIENT_ID: 'test-key' });
    const stations = await frost.listStations(io);
    expect(io.calls).toHaveLength(3);
    expect(io.calls.every((c) => c.headers.authorization === `Basic ${Buffer.from('test-key:').toString('base64')}`)).toBe(true);
    expect(io.calls.every((c) => new URL(c.url).searchParams.get('types') === 'SensorSystem' && new URL(c.url).searchParams.get('country') === 'NO')).toBe(true);
    expect(stations).toEqual([
      { id: 'SN18700', name: 'OSLO - BLINDERN', lat: 59.9423, lon: 10.72, alt: 94, hourly: true, depth: true },
      { id: 'SN99001', name: 'TEST HEIGHTS', lat: 60.85, lon: 8.3, alt: 1100, hourly: false, depth: true },
      { id: 'SN99002', name: 'TEST VALLEY', lat: 60.8, lon: 8.4, alt: 600, hourly: true, depth: false },
    ]); // SN99003 has no position and is left out
    const site = { lat: 60.83, lon: 8.35, alt: 900 };
    expect(pickStation(stations, site, { ...frost.window, want: 'depth' }).id).toBe('SN99001');
    expect(pickStation(stations, site, { ...frost.window, want: 'hourly' }).id).toBe('SN99002');
    expect(pickStation(stations, { lat: 70, lon: 25, alt: 100 }, { ...frost.window })).toBeNull();
  });

  it('covers Norway and Svalbard, not the Alps', () => {
    expect(frost.covers(60.83, 8.35)).toBe(true);
    expect(frost.covers(78.2, 15.6)).toBe(true);
    expect(frost.covers(45.9, 6.9)).toBe(false);
  });
});
