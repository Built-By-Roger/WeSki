import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { meteofrance, departementOf, packageUrl } from '../worker/obs/meteofrance.js';
import { pickStation, historyWindow } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}`, import.meta.url), 'utf8'));
const PKG = fixture('meteofrance-paquet-horaire.json');
const LIST = fixture('meteofrance-stations.json');
const NOW = Date.parse('2026-12-17T12:20:00Z');
const STATION = { id: '73054001', name: 'BOURG ST MAURICE', lat: 45.612667, lon: 6.763333, alt: 865, hourly: true, depth: true, km: 4.1, gap: -1000 };
const SITE = { lat: 45.63, lon: 6.8, alt: 1865 };
const at = (s) => Date.parse(s);

function stubIo(env = {}) {
  const calls = [];
  return {
    calls, env, pauseMs: 0,
    json: async (url, ttl, headers) => { calls.push({ url, ttl, headers }); return url.includes('id-departement=73&') ? PKG.body : []; },
    text: async (url, ttl, headers) => { calls.push({ url, ttl, headers }); return LIST.body; },
  };
}

describe('Météo-France adapter: off without METEOFRANCE_API_KEY', () => {
  it('returns nothing and makes no request without the secret', async () => {
    for (const env of [{}, { METEOFRANCE_API_KEY: '' }, { METEOFRANCE_API_KEY: ' ' }]) {
      const io = stubIo(env);
      expect(await meteofrance.hourly(STATION, SITE, NOW, io)).toEqual([]);
      expect(await meteofrance.depth(STATION, NOW, io)).toBeNull();
      expect(io.calls).toHaveLength(0);
    }
    expect(meteofrance.needsSecret).toBe('METEOFRANCE_API_KEY');
  });
});

describe('Météo-France adapter: requests', () => {
  it('asks the département package once, with the key in the apikey header and a 1 h cache', async () => {
    const io = stubIo({ METEOFRANCE_API_KEY: 'test-key' });
    await meteofrance.hourly(STATION, SITE, NOW, io);
    expect(io.calls).toEqual([{ url: 'https://public-api.meteofrance.fr/public/DPPaquetObs/v2/paquet/horaire?id-departement=73&format=json', ttl: 3600, headers: { apikey: 'test-key' } }]);
    await meteofrance.depth(STATION, NOW, io);
    expect(io.calls).toHaveLength(2);
    expect(io.calls[1].url).toBe(io.calls[0].url); // the same URL: a cache hit in the Worker
  });

  it('finds the département from the station id, Ain to Corsica, and not overseas', () => {
    expect(departementOf('01014002')).toBe(1);
    expect(departementOf('20004002')).toBe(20);
    expect(departementOf('73054001')).toBe(73);
    expect(departementOf('97101015')).toBeNull();
    expect(departementOf('7305400')).toBeNull();
    expect(packageUrl(5)).toContain('id-departement=5&');
  });
});

describe('Météo-France adapter: parsing (fixture constructed from the documented format)', () => {
  it('keeps only this station, puts each record into the hour ending at its validity_time, oldest first', async () => {
    const rows = await meteofrance.hourly(STATION, SITE, NOW, stubIo({ METEOFRANCE_API_KEY: 'test-key' }));
    expect(rows.map((r) => new Date(r.ms).toISOString())).toEqual([
      '2026-12-16T11:00:00.000Z', '2026-12-17T08:00:00.000Z', '2026-12-17T09:00:00.000Z', '2026-12-17T10:00:00.000Z', '2026-12-17T11:00:00.000Z',
    ]);
    const { from, to } = historyWindow(NOW);
    expect(rows.every((r) => r.ms >= from && r.ms <= to && r.model === 'obs:73054001' && r.src === 'meteofrance')).toBe(true);
  });

  it('converts kelvin and metres, corrects the temperature to the site and keeps missing values null', async () => {
    const rows = await meteofrance.hourly(STATION, SITE, NOW, stubIo({ METEOFRANCE_API_KEY: 'test-key' }));
    const row = (s) => rows.find((r) => r.ms === at(s));
    const r8 = row('2026-12-17T08:00:00Z');
    expect(r8.t).toBeCloseTo(265.65 - 273.15 - 1000 * 0.0065, 5); // −7.5 °C at 865 m, the site 1000 m higher
    expect(r8).toMatchObject({ snow: 1.4, rain: 0, wind: 3.4, gust: 8.2, vis: 900, depth: 86, code: null, km: 4.1, gap: -1000 });
    expect(r8.issued).toBe(at('2026-12-17T09:00:00Z'));
    const r9 = row('2026-12-17T09:00:00Z');
    expect(r9).toMatchObject({ snow: null, rain: null, gust: null, depth: null, vis: 1500, wind: 3 }); // fxy is never used as the gust
    expect(row('2026-12-17T10:00:00Z')).toMatchObject({ snow: 0, rain: 0.6, depth: 87 }); // +1 °C: rain
    expect(row('2026-12-17T11:00:00Z')).toMatchObject({ snow: 0, rain: 0, depth: 85, vis: 12000 });
    expect(row('2026-12-16T11:00:00Z')).toMatchObject({ snow: 0, rain: 0, depth: 80 }); // a measured 0 mm stays 0
  });

  it('gives the newest snow depth and the change from 24 h earlier', async () => {
    expect(await meteofrance.depth(STATION, NOW, stubIo({ METEOFRANCE_API_KEY: 'test-key' }))).toEqual({ cm: 85, at: at('2026-12-17T12:00:00Z'), change24h: 5 });
  });

  it('also reads the GeoJSON shape of the package', async () => {
    const geo = PKG.body.map(({ lat, lon, ...properties }) => ({ type: 'Feature', geometry: { type: 'Point', coordinates: [lon, lat] }, properties }));
    const io = { env: { METEOFRANCE_API_KEY: 'test-key' }, json: async () => geo };
    expect(await meteofrance.hourly(STATION, SITE, NOW, io)).toEqual(await meteofrance.hourly(STATION, SITE, NOW, stubIo({ METEOFRANCE_API_KEY: 'test-key' })));
  });
});

describe('Météo-France adapter: stations (recorded public list)', () => {
  it('lists mainland and Corsican stations without the key, none with snow depth', async () => {
    const io = stubIo({});
    const stations = await meteofrance.listStations(io);
    expect(io.calls).toHaveLength(1);
    expect(io.calls[0].headers).toEqual({}); // the public list on data.gouv.fr: no key sent
    expect(stations.find((s) => s.id === '73054001')).toEqual({ id: '73054001', name: 'BOURG ST MAURICE', lat: 45.612667, lon: 6.763333, alt: 865, hourly: true, depth: false });
    expect(stations.some((s) => s.id === '97101015')).toBe(false); // Guadeloupe: outside the covered box
    expect(stations.every((s) => /^[A-Za-z0-9:_.-]{1,40}$/.test(s.id) && s.depth === false)).toBe(true);
    expect(pickStation(stations, { lat: 45.5, lon: 6.68, alt: 2000 }, { ...meteofrance.window, want: 'depth' })).toBeNull();
  });

  it('with the key, marks snow depth from the packages of the mountain départements', async () => {
    const io = stubIo({ METEOFRANCE_API_KEY: 'test-key' });
    const stations = await meteofrance.listStations(io);
    const asked = io.calls.slice(1).map((c) => new URL(c.url).searchParams.get('id-departement'));
    expect(asked).toEqual(['20', '73', '74']);
    expect(io.calls.slice(1).every((c) => c.headers.apikey === 'test-key')).toBe(true);
    const plagne = stations.find((s) => s.id === '73150004');
    expect(plagne).toMatchObject({ hourly: true, depth: true, alt: 2120 });
    expect(stations.find((s) => s.id === '73051001')).toMatchObject({ hourly: false, depth: false }); // not in the package
    const site = { lat: 45.5, lon: 6.68, alt: 2000 };
    expect(pickStation(stations, site, { ...meteofrance.window, want: 'depth' }).id).toBe('73150004');
  });
});
