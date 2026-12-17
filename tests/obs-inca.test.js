import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { inca, austriaLambert } from '../worker/obs/inca.js';
import { HOUR, historyWindow } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8'));
const NOW = Date.parse('2026-12-17T03:33:14Z'); // when the fixture was recorded
const BASE = { lat: 47.129, lon: 10.268, alt: 1304 }; // St. Anton am Arlberg, base
const stubIo = (body) => {
  const urls = [];
  return { urls, io: { json: async (url) => { urls.push(url); return structuredClone(body); }, text: async () => { throw new Error('no text'); }, env: {} } };
};

describe('GeoSphere INCA analysis adapter', () => {
  it('reads the recorded analysis for St. Anton: end-of-hour stamps become hour starts, one request', async () => {
    const { io, urls } = stubIo(fixture('inca-stanton-base').body);
    const rows = await inca.hourly(BASE, BASE, NOW, io);
    expect(urls).toHaveLength(1);
    expect(urls[0]).toContain('inca-v2-1h-1km?parameters=2t,tp,10u,10v&lat_lon=47.129,10.268&start=2026-12-13T04:00&end=2026-12-17T03:00');
    const { from, to } = historyWindow(NOW);
    expect(rows).toHaveLength(95); // the 02:00-03:00 analysis was not published yet: left out, not filled
    expect(rows[0].ms).toBe(from);
    expect(rows.at(-1).ms).toBe(to - HOUR);
    expect(rows.every((r, i) => i === 0 || r.ms > rows[i - 1].ms)).toBe(true);
    // stamped 2026-12-13T04:00: 2t -6.7, tp 0, wind 2.3/0.5
    expect(rows[0]).toMatchObject({ t: -6.7, snow: 0, rain: 0, wind: 2.4, gust: null, vis: null, code: null, depth: null, src: 'inca', model: 'obs:47.1254_10.2733', gap: null, km: 0.6 });
    // stamped 2026-12-13T14:00 (the hour 13:00-14:00): 1.78 mm at -0.2 °C is snow
    const snowy = rows.find((r) => r.ms === Date.parse('2026-12-13T13:00Z'));
    expect(snowy).toMatchObject({ t: -0.2, snow: 1.78, rain: 0, issued: Date.parse('2026-12-13T14:00Z') });
  });

  it('applies no height correction (the API gives no grid height): the analysis is taken at the site\'s height', async () => {
    const summit = { lat: 47.157, lon: 10.212, alt: 2811 };
    const { io } = stubIo(fixture('inca-stanton-base').body);
    const rows = await inca.hourly(summit, summit, NOW, io);
    expect(rows[0].t).toBe(-6.7);
  });

  it('keeps missing values null, never 0', async () => {
    const body = fixture('inca-stanton-base').body;
    const p = body.features[0].properties.parameters;
    p.tp.data[10] = null; p['10u'].data[10] = null; p['2t'].data[11] = null; p.tp.data[11] = null;
    p['2t'].data[12] = null; p.tp.data[12] = null; p['10u'].data[12] = null; p['10v'].data[12] = null;
    const { io } = stubIo(body);
    const rows = await inca.hourly(BASE, BASE, NOW, io);
    const at = (i) => rows.find((r) => r.ms === Date.parse(body.timestamps[i]) - HOUR);
    expect(at(10)).toMatchObject({ snow: null, rain: null, wind: null });
    expect(at(10).t).not.toBeNull();
    expect(at(11)).toMatchObject({ t: null, feels: null, snow: null, rain: null });
    expect(at(12)).toBeUndefined(); // nothing measured: the hour is left out
  });

  it('covers INCA\'s grid (Austria and its borders), not beyond', () => {
    expect(inca.covers(47.129, 10.268)).toBe(true); // St. Anton
    expect(inca.covers(48.21, 16.37)).toBe(true); // Vienna
    expect(inca.covers(46.02, 7.75)).toBe(false); // Zermatt
    expect(inca.covers(45.6, 8.2)).toBe(false); // inside the lat/lon box, outside the projected grid
    expect(inca.covers(48.85, 2.35)).toBe(false);
    const { x, y } = austriaLambert(47.5, 13 + 1 / 3);
    expect([Math.round(x), Math.round(y)]).toEqual([400000, 400000]);
    expect(inca.gridded).toBe(true);
    expect(inca.needsSecret).toBeNull();
  });
});
