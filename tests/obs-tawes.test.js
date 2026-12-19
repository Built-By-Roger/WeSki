import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { tawes } from '../worker/obs/tawes.js';
import { HOUR, historyWindow, pickStation } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8'));
const NOW = Date.parse('2026-12-17T03:33:14Z'); // when the fixtures were recorded
const BASE = { lat: 47.129, lon: 10.268, alt: 1304 }; // St. Anton am Arlberg, base
const SUMMIT = { lat: 47.157, lon: 10.212, alt: 2811 }; // Valluga
const STANTON = { id: '14302', name: 'St. Anton am Arlberg', lat: 47.13139, lon: 10.26667, alt: 1304.1, km: 0.3, gap: 0, hourly: true, depth: true };
const stubIo = (body) => {
  const urls = [];
  return { urls, io: { json: async (url) => { urls.push(url); return structuredClone(body); }, text: async () => { throw new Error('no text'); }, env: {} } };
};
const at = (rows, iso) => rows.find((r) => r.ms === Date.parse(iso));

describe('GeoSphere Austria station adapter (klima-v2-1h)', () => {
  it('lists the active stations with what they measure, in two requests', async () => {
    const { metadata, probe } = fixture('tawes-stations').body;
    const urls = [];
    const text = async (url) => { urls.push(url); return JSON.stringify(url.endsWith('/metadata') ? metadata : probe); };
    const stations = await tawes.listStations({ text }, NOW);
    expect(urls).toHaveLength(2); // the metadata, then one probe (19 stations, fewer than one chunk)
    expect(urls[1]).toContain('parameters=tl,sh&station_ids=');
    expect(stations.length).toBeGreaterThan(10);
    expect(stations.every((s) => /^[A-Za-z0-9:_.-]{1,40}$/.test(s.id))).toBe(true);
    expect(stations.find((s) => s.id === '14302')).toEqual({ id: '14302', name: 'St. Anton am Arlberg', lat: 47.13139, lon: 10.26667, alt: 1304.1, hourly: true, depth: true });
    expect(stations.find((s) => s.id === '14308')).toMatchObject({ name: 'Valluga', hourly: true, depth: false });
    expect(stations.some((s) => s.id === '119')).toBe(false); // a COMBINED series of the same place is left out
    // pickStation on the list: the base gets St. Anton, the summit Valluga (no snow depth there, and Galzig is 732 m lower)
    expect(pickStation(stations, BASE, { ...tawes.window, want: 'hourly' })).toMatchObject({ id: '14302', km: 0.3, gap: 0 });
    expect(pickStation(stations, BASE, { ...tawes.window, want: 'depth' })).toMatchObject({ id: '14302' });
    expect(pickStation(stations, SUMMIT, { ...tawes.window, want: 'hourly' })).toMatchObject({ id: '14308', gap: -6 });
    expect(pickStation(stations, SUMMIT, { ...tawes.window, want: 'depth' })).toBeNull();
    // a fetchText function works too (the contract's older form)
    expect(await tawes.listStations(text, NOW)).toEqual(stations);
  });

  it('reads the recorded hours of St. Anton: end-of-hour stamps become hour starts, one request', async () => {
    const { io, urls } = stubIo(fixture('tawes-stanton-14302').body);
    const rows = await tawes.hourly(STANTON, BASE, NOW, io);
    expect(urls).toEqual(['https://dataset.api.hub.geosphere.at/v1/station/historical/klima-v2-1h?parameters=tl,rr,ff,ffx,sh&station_ids=14302&start=2026-12-13T04:00&end=2026-12-17T03:00&output_format=geojson']);
    const { from, to } = historyWindow(NOW);
    expect(rows).toHaveLength(96);
    expect([rows[0].ms, rows.at(-1).ms]).toEqual([from, to]);
    // stamped 2026-12-13T14:00: tl 1.5, rr 1.6 (rain above 0 °C), ff 2.6, ffx 5.1, sh 14
    expect(at(rows, '2026-12-13T13:00Z')).toMatchObject({ t: 1.5, rain: 1.6, snow: 0, wind: 2.6, gust: 5.1, depth: 14, src: 'tawes', model: 'obs:14302', km: 0.3, gap: 0, issued: Date.parse('2026-12-13T14:00Z') });
    // stamped 2026-12-13T04:00: tl -5.9, rr 0 at a freezing station: 0 cm of snow, measured
    expect(rows[0]).toMatchObject({ t: -5.9, snow: 0, rain: 0, depth: 18 });
    // the newest hour has no precipitation yet: snow and rain stay null, the rest is there
    expect(rows.at(-1)).toMatchObject({ t: -1.4, snow: null, rain: null, wind: 0.7, gust: 2.3, depth: 12, vis: null, code: null });
  });

  it('corrects the temperature from the station\'s height to the site\'s', async () => {
    const { io } = stubIo(fixture('tawes-stanton-14302').body);
    const rows = await tawes.hourly(STANTON, { ...BASE, alt: 1800 }, NOW, io);
    expect(at(rows, '2026-12-13T13:00Z').t).toBe(-1.7); // 1.5 + (1304.1 - 1800) × 0.0065
  });

  it('gives the snow depth with its time and 24-hour change from the same request', async () => {
    const { io, urls } = stubIo(fixture('tawes-stanton-14302').body);
    await tawes.hourly(STANTON, BASE, NOW, io);
    expect(await tawes.depth(STANTON, NOW, io)).toEqual({ cm: 12, at: Date.parse('2026-12-17T03:00Z'), change24h: 0 });
    expect(new Set(urls).size).toBe(1); // hourly and depth share one cached URL
  });

  it('keeps missing values null and returns no depth when the station has none', async () => {
    const body = fixture('tawes-stanton-14302').body;
    const p = body.features[0].properties.parameters;
    p.sh.data = p.sh.data.map(() => null);
    p.ffx.data[9] = null;
    const { io } = stubIo(body);
    const rows = await tawes.hourly(STANTON, BASE, NOW, io);
    expect(at(rows, '2026-12-13T13:00Z')).toMatchObject({ depth: null, gust: 5.1 });
    expect(rows[9].gust).toBeNull();
    expect(await tawes.depth(STANTON, NOW, io)).toBeNull();
  });

  it('covers Austria only', () => {
    expect(tawes.covers(47.129, 10.268)).toBe(true);
    expect(tawes.covers(46.02, 7.75)).toBe(false);
    expect(tawes.gridded).toBe(false);
    expect(tawes.window).toEqual({ maxKm: 20, maxGapM: 400 });
    expect(HOUR).toBe(3600e3);
  });
});
