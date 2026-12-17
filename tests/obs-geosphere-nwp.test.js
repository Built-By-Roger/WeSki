import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { geosphereNwp, precipOf } from '../worker/sources/geosphere-nwp.js';
import { hourGrid } from '../worker/weather-util.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/${name}.json`, import.meta.url), 'utf8'));
const NOW = Date.parse('2026-12-17T03:33:14Z'); // when the fixture was recorded
const BASE = { lat: 47.129, lon: 10.268, alt: 1304 }; // St. Anton am Arlberg, base
const H = (iso) => Date.parse(iso);

function stubFetch(body) {
  const calls = [];
  vi.stubGlobal('fetch', async (url, init) => { calls.push({ url: String(url), ua: init?.headers?.['user-agent'] }); return new Response(JSON.stringify(body)); });
  return calls;
}
afterEach(() => vi.unstubAllGlobals());

describe('GeoSphere Austria C-LAEF 1 km forecast (nwp-v2-1h-1km)', () => {
  it('reads the recorded run for St. Anton on the forecast grid, in one request', async () => {
    const calls = stubFetch(fixture('geosphere-nwp-stanton-base').body);
    const grid = hourGrid('Europe/Vienna', NOW); // from 2026-12-16T23:00Z (local midnight)
    const { hours, issued, gridElevation } = await geosphereNwp.fetchPoint(BASE.lat, BASE.lon, BASE.alt, 'Europe/Vienna', grid);
    expect(calls).toEqual([{ url: 'https://dataset.api.hub.geosphere.at/v1/timeseries/forecast/nwp-v2-1h-1km?parameters=2t,10u,10v,10fg,tcc,tp,rain,sf,pt,sy&lat_lon=47.129,10.268&output_format=geojson', ua: 'weski-build' }]);
    expect(issued).toBe(H('2026-12-16T21:00Z'));
    expect(gridElevation).toBeNull();
    expect(hours).toHaveLength(grid.length);
    const hour = (iso) => hours[grid.indexOf(H(iso))];
    // before the run's first stamp (03:00): unknown, never copied
    for (const iso of ['2026-12-16T23:00Z', '2026-12-17T02:00Z']) {
      expect(hour(iso)).toEqual({ t: null, feels: null, wind: null, gust: null, dir: null, cloud: null, pop: null, snow: null, rain: null, vis: null, frz: null, acc: 1, filled: true, code: null });
    }
    // 03:00: 2t 0.0, wind 0.1/0.4 at 03:00; gust 0.6, no precipitation in the interval stamped 04:00; cloud 78.5 %
    const h3 = hour('2026-12-17T03:00Z');
    expect(h3).toMatchObject({ t: 0, gust: 0.6, dir: 194, cloud: 78.5, pop: null, snow: 0, rain: 0, vis: null, frz: null, acc: 1, filled: false, code: 3 });
    expect(h3.wind).toBeCloseTo(Math.hypot(0.1, 0.4), 6);
    expect(hour('2026-12-17T12:00Z')).toMatchObject({ t: 5, cloud: 94.5, gust: 1.3, filled: false });
    // the run ends at 2026-12-19T09:00: the hour 08:00 is the last one with both stamps, the rest is unknown
    expect(hour('2026-12-19T08:00Z').filled).toBe(false);
    expect(hour('2026-12-19T09:00Z').filled).toBe(true);
    expect(hours.at(-1)).toMatchObject({ t: null, snow: null, filled: true });
  });

  it('uses the model\'s own snowfall and rain, and keeps missing values null', async () => {
    const body = fixture('geosphere-nwp-stanton-base').body;
    const p = body.features[0].properties.parameters;
    const k = body.timestamps.indexOf('2026-12-17T06:00+00:00'); // the interval 05:00-06:00
    p.sf.data[k] = 1.2; p.rain.data[k] = 0.3; p.tp.data[k] = 1.5; p.pt.data[k] = 7;
    p.sf.data[k + 1] = null; p.rain.data[k + 1] = null; p.tp.data[k + 1] = 2; // 06:00-07:00, split at 2t of 06:00
    p.sf.data[k + 2] = null; p.rain.data[k + 2] = null; p.tp.data[k + 2] = null; p['10fg'].data[k + 2] = null;
    p['2t'].data[k + 3] = null;
    stubFetch(body);
    const grid = hourGrid('UTC', NOW);
    const { hours } = await geosphereNwp.fetchPoint(BASE.lat, BASE.lon, BASE.alt, 'UTC', grid);
    const hour = (iso) => hours[grid.indexOf(H(iso))];
    expect(hour('2026-12-17T05:00Z')).toMatchObject({ snow: 1.2, rain: 0.3, code: 68 }); // pt 7: rain and snow
    const t6 = p['2t'].data[k];
    expect(t6).toBe(-0.8);
    expect(hour('2026-12-17T06:00Z')).toMatchObject({ t: -0.8, snow: 2, rain: 0 });
    expect(hour('2026-12-17T07:00Z')).toMatchObject({ snow: null, rain: null, gust: null, filled: false });
    expect(hour('2026-12-17T09:00Z')).toMatchObject({ t: null, feels: null, filled: false });
  });

  it('splits total precipitation at the temperature when the model gives no snowfall', () => {
    expect(precipOf({ sf: null, rain: null, tp: 2, t: 0 })).toEqual({ snow: 2, rain: 0 });
    expect(precipOf({ sf: null, rain: null, tp: 2, t: 1 })).toEqual({ snow: 1, rain: 1 });
    expect(precipOf({ sf: null, rain: null, tp: 2, t: 2.5 })).toEqual({ snow: 0, rain: 2 });
    expect(precipOf({ sf: null, rain: null, tp: null, t: -5 })).toEqual({ snow: null, rain: null });
    expect(precipOf({ sf: 0.4, rain: 0, tp: 0.4, t: 3 })).toEqual({ snow: 0.4, rain: 0 });
  });

  it('describes itself like the other forecast adapters', () => {
    expect(geosphereNwp).toMatchObject({ id: 'geosphere', model: 'nwp-v2-1h-1km', horizonHours: 60 });
    expect(geosphereNwp.family(47, 10)).toBe('arome_at');
    expect(geosphereNwp.nominalKm(47, 10)).toBe(1);
    expect(geosphereNwp.covers(47.129, 10.268, 1304)).toBe(true);
    expect(geosphereNwp.covers(46.02, 7.75, 1600)).toBe(true); // the domain is the extended Alps
    expect(geosphereNwp.covers(60, 10, 0)).toBe(false);
  });
});
