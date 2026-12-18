import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { amedas, blockName, jstKey } from '../worker/obs/amedas.js';
import { pickStation } from '../worker/obs/common.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8')).body;
const NOW = Date.parse('2026-12-17T03:40:00Z'); // 12:40 JST, when the fixtures were recorded
const H = 3600e3;

function stubIo(bodyFor) {
  const urls = [];
  return {
    urls,
    env: {},
    json: async (url) => { urls.push(url); const b = bodyFor(url); if (b instanceof Error) throw b; return b; },
    text: async (url) => { urls.push(url); return JSON.stringify(bodyFor(url)); },
  };
}
/** Serves the recorded blocks of one station by file name; a block not recorded answers 404. */
const blocksIo = (name) => {
  const blocks = fixture(name);
  return stubIo((url) => blocks[/\/(\d{8}_\d{2})\.json$/.exec(url)?.[1]] ?? new Error('weather source 404'));
};
const KUTCHAN = { id: '16217', lat: 42.9, lon: 140.7567, alt: 176, km: 6.8, gap: -84 };
const BASE = { lat: 42.86, lon: 140.7, alt: 260 };

describe('amedas (Japan Meteorological Agency)', () => {
  it('reads the station table: [degrees, minutes], heights and which stations measure snow depth', async () => {
    const io = stubIo(() => fixture('amedas-stations'));
    const list = await amedas.listStations(io);
    expect(io.urls).toEqual(['https://www.jma.go.jp/bosai/amedas/const/amedastable.json']);
    expect(list.find((s) => s.id === '16217')).toEqual({ id: '16217', name: 'Kutchan', lat: 42.9, lon: 140.7567, alt: 176, hourly: true, depth: true });
    expect(list.find((s) => s.id === '16272')).toMatchObject({ name: 'Niseko', alt: 113, hourly: true, depth: false });
    expect(pickStation(list, BASE, amedas.window)).toMatchObject({ id: '16217', gap: -84 });
    expect(pickStation(list, { lat: 42.867, lon: 140.687, alt: 1308 }, amedas.window)).toBeNull(); // summit: nothing within 400 m
  });

  it('converts JST keys and names the 3-hour blocks', () => {
    expect(jstKey('20261217120000')).toBe(Date.parse('2026-12-17T03:00:00Z'));
    expect(blockName(Date.parse('2026-12-17T03:00:00Z'))).toBe('20261217_12');
    expect(blockName(Date.parse('2026-12-16T15:00:00Z'))).toBe('20261217_00');
  });

  it('asks the 3 newest blocks and gives the 7 hours they hold, oldest first', async () => {
    const io = blocksIo('amedas-16217');
    const rows = await amedas.hourly(KUTCHAN, BASE, NOW, io);
    expect(io.urls.map((u) => u.split('/').pop())).toEqual(['20261217_06.json', '20261217_09.json', '20261217_12.json']);
    expect(rows.map((r) => new Date(r.ms).toISOString().slice(11, 16))).toEqual(['20:00', '21:00', '22:00', '23:00', '00:00', '01:00', '02:00']);
    expect(rows.every((r, i) => i === 0 || r.ms === rows[i - 1].ms + H)).toBe(true);
    // 12:00 JST record = the hour 02:00–03:00 UTC: 3.5 °C at 176 m → 260 m is 3.0 °C; 0 mm, 0 cm new, 23 cm deep
    expect(rows.at(-1)).toMatchObject({ ms: Date.parse('2026-12-17T02:00:00Z'), t: 3, snow: 0, rain: 0, wind: 2.6, vis: 20000, depth: 23, gust: null, code: null, src: 'amedas', model: 'obs:16217', km: 6.8, gap: -84 });
    // 06:00 JST: −10.1 °C → −10.6 °C at the base
    expect(rows[0]).toMatchObject({ t: -10.6, depth: 24, snow: 0, rain: 0 });
  });

  it('leaves what a station does not measure null (Niseko: precipitation only; snow1h has no quality there)', async () => {
    const rows = await amedas.hourly({ id: '16272', lat: 42.7783, lon: 140.6667, alt: 113 }, BASE, NOW, blocksIo('amedas-16272'));
    expect(rows.length).toBe(7);
    expect(rows.every((r) => r.t === null && r.wind === null && r.depth === null && r.vis === null && r.feels === null)).toBe(true);
    expect(rows.every((r) => r.snow === 0 && r.rain === 0)).toBe(true); // 0.0 mm measured, temperature unknown
  });

  it('uses snow1h for new snow, and gives no rain for a mixed hour above 0 °C', async () => {
    const blocks = structuredClone(fixture('amedas-16217'));
    const rec = blocks['20261217_12']['20261217120000'];
    rec.snow1h = [2, 0]; rec.precipitation1h = [3.5, 0];
    const io = stubIo((url) => blocks[/\/(\d{8}_\d{2})\.json$/.exec(url)?.[1]] ?? new Error('404'));
    const last = (await amedas.hourly(KUTCHAN, BASE, NOW, io)).at(-1);
    expect(last).toMatchObject({ snow: 2, rain: null });
    rec.temp = [-3, 0];
    const cold = (await amedas.hourly(KUTCHAN, BASE, NOW, io)).at(-1);
    expect(cold).toMatchObject({ snow: 2, rain: 0 });
    rec.snow1h = [0, 5]; // quality 5 = missing: back to the precipitation split
    expect((await amedas.hourly(KUTCHAN, BASE, NOW, io)).at(-1)).toMatchObject({ snow: 3.5, rain: 0 });
  });

  it('gives the latest depth and its change since the same hour yesterday in 2 requests', async () => {
    const io = blocksIo('amedas-16217');
    expect(await amedas.depth(KUTCHAN, NOW, io)).toEqual({ cm: 23, at: Date.parse('2026-12-17T03:00:00Z'), change24h: -4 });
    expect(io.urls.map((u) => u.split('/').pop())).toEqual(['20261217_12.json', '20261216_12.json']);
  });

  it('never throws on a failure or a changed shape', async () => {
    for (const body of [new Error('down'), null, [], 'text', { 20261217120000: 'x' }, { a: { temp: 3 } }, { 20261217120000: { temp: ['3', 0], snow: [5] } }]) {
      const a = stubIo(() => body), b = stubIo(() => body);
      expect(await amedas.hourly(KUTCHAN, BASE, NOW, a)).toEqual([]);
      expect(await amedas.depth(KUTCHAN, NOW, b)).toBeNull();
      expect(a.urls.length).toBeLessThanOrEqual(3);
      expect(b.urls.length).toBeLessThanOrEqual(3);
    }
    expect(await amedas.listStations(stubIo(() => ({ x: 1, 16217: { lat: 'a' } })))).toEqual([]);
    expect(await amedas.hourly({ id: '../x' }, BASE, NOW, stubIo(() => ({})))).toEqual([]);
  });

  it('covers Japan only, needs no key', () => {
    expect(amedas.covers(42.87, 140.69)).toBe(true);
    expect(amedas.covers(50.07, -122.95)).toBe(false);
    expect(amedas.needsSecret).toBeNull();
    expect(amedas.window).toEqual({ maxKm: 15, maxGapM: 400 });
  });
});
