import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { snowgrid } from '../worker/obs/snowgrid.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8'));
const NOW = Date.parse('2026-12-17T03:33:14Z'); // when the fixture was recorded
const BASE = { lat: 47.129, lon: 10.268, alt: 1304 }; // St. Anton am Arlberg, base
const stubIo = (body) => {
  const urls = [];
  return { urls, io: { json: async (url) => { urls.push(url); return structuredClone(body); }, text: async () => { throw new Error('no text'); }, env: {} } };
};

describe('GeoSphere SNOWGRID snow depth analysis', () => {
  it('reads the newest day of the recorded analysis for St. Anton, marked as an analysis, in one request', async () => {
    const { io, urls } = stubIo(fixture('snowgrid-stanton-base').body);
    expect(await snowgrid.depth(BASE, NOW, io)).toEqual({ cm: 23, at: Date.parse('2026-12-15T00:00Z'), change24h: -2, analysis: true });
    expect(urls).toEqual(['https://dataset.api.hub.geosphere.at/v1/timeseries/historical/snowgrid_cl-v2-1d-1km?parameters=snow_depth&lat_lon=47.129,10.268&start=2026-12-07T00:00&end=2026-12-17T00:00&output_format=geojson']);
  });

  it('gives no change when the day before is missing, and nothing when there is no value', async () => {
    const body = fixture('snowgrid-stanton-base').body;
    const d = body.features[0].properties.parameters.snow_depth.data;
    d[7] = null;
    expect((await snowgrid.depth(BASE, NOW, stubIo(body).io)).change24h).toBeNull();
    d.fill(null);
    expect(await snowgrid.depth(BASE, NOW, stubIo(body).io)).toBeNull();
  });

  it('is a depth-only grid over Austria', async () => {
    expect(snowgrid.provides).toEqual({ hourly: false, depth: true });
    expect(snowgrid.gridded).toBe(true);
    expect(await snowgrid.hourly()).toEqual([]);
    expect(snowgrid.covers(47.129, 10.268)).toBe(true);
    expect(snowgrid.covers(46.02, 7.75)).toBe(false);
  });
});
