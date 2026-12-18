import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { ghcn, dataUrl, MAX_AGE_DAYS } from '../worker/obs/ghcn.js';
import { pickStation } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8')).body;
const stubIo = (body) => { const calls = []; return { calls, env: {}, json: async (url) => { calls.push(url); return body; }, text: async () => { throw new Error('no text'); } }; };
const DEC12 = Date.UTC(2026, 11, 12, 18); // the day the archive's newest values were current
const listed = () => {
  const { stations, inventory } = fixture('ghcn-stations');
  return ghcn.listStations(async (url) => (url.endsWith('ghcnd-stations.txt') ? stations : inventory), Date.UTC(2026, 11, 17));
};

describe('ghcn adapter', () => {
  it('lists stations with snow depth reported this year or last, from the station inventory', async () => {
    const list = await listed();
    expect(list.map((s) => s.id).sort()).toEqual(['US1UTSM0012', 'US1VTLM0001', 'US1VTLM0026', 'USC00420072', 'USC00426644', 'USC00427942', 'USC00435416', 'USS0011J56S']);
    expect(list.find((s) => s.id === 'USC00435416')).toMatchObject({ name: 'MT MANSFIELD', lat: 44.5247, lon: -72.8153, alt: 1204, hourly: false, depth: true });
    expect(pickStation(list, { lat: 40.6461, lon: -111.498, alt: 2100 }, { ...ghcn.window, want: 'depth' }).id).toBe('USC00426644');
    expect(pickStation(list, { lat: 44.5303, lon: -72.7814, alt: 1100 }, { ...ghcn.window, want: 'depth' }).id).toBe('USC00435416');
    expect(pickStation(list, { lat: 40.6461, lon: -111.498, alt: 2100 }, ghcn.window)).toBe(null); // no hourly data
  });

  it('asks for the last days of SNOW and SNWD in metric units, in one request', async () => {
    expect(dataUrl({ id: 'USC00420072' }, DEC12)).toBe('https://www.ncei.noaa.gov/access/services/data/v1?dataset=daily-summaries&stations=USC00420072&dataTypes=SNOW%2CSNWD&startDate=2026-12-08&endDate=2026-12-12&format=json&units=metric');
    const io = stubIo(fixture('ghcn-alta'));
    await ghcn.depth({ id: 'USC00420072' }, DEC12, io);
    expect(io.calls).toHaveLength(1);
    expect(ghcn.provides).toEqual({ hourly: false, depth: true });
    expect(await ghcn.hourly()).toEqual([]);
  });

  it('gives the newest depth, its change from the day before and the new snow of that day (Alta)', async () => {
    const d = await ghcn.depth({ id: 'USC00420072' }, DEC12, stubIo(fixture('ghcn-alta')));
    expect(d).toEqual({ cm: 78.7, at: Date.UTC(2026, 11, 12), change24h: 10.1, newSnow24h: 5.8, date: '2026-12-11' });
  });

  it('keeps unreported new snow null (Mount Mansfield reports depth only)', async () => {
    const d = await ghcn.depth({ id: 'USC00435416' }, DEC12, stubIo(fixture('ghcn-mansfield')));
    expect(d).toEqual({ cm: 27.9, at: Date.UTC(2026, 11, 12), change24h: 0, newSnow24h: null, date: '2026-12-11' });
  });

  it('has no change24h when the day before is missing', async () => {
    const body = fixture('ghcn-alta').filter((r) => r.DATE !== '2026-12-10');
    expect((await ghcn.depth({ id: 'USC00420072' }, DEC12, stubIo(body))).change24h).toBe(null);
  });

  it('gives nothing when the newest depth is older than the limit, or the archive has nothing yet', async () => {
    expect(MAX_AGE_DAYS).toBe(3);
    expect(await ghcn.depth({ id: 'USC00420072' }, Date.UTC(2026, 11, 15, 12), stubIo(fixture('ghcn-alta')))).toBe(null);
    expect(await ghcn.depth({ id: 'USC00420072' }, Date.UTC(2026, 11, 14, 12), stubIo(fixture('ghcn-alta')))).not.toBe(null);
    expect(await ghcn.depth({ id: 'USC00435416' }, Date.UTC(2026, 11, 17, 3), stubIo(fixture('ghcn-empty')))).toBe(null);
  });
});
