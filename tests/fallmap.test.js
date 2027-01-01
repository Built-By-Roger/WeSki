import { afterEach, describe, expect, it, vi } from 'vitest';
import { LEVELS, PLACES, amountAt, fallDay, fallOver, fallRange, gridPlace, validGrid } from '../src/fallmap.js';
import { createLayersUi } from '../src/layersui.js';
import { fallStrip, precipColour, snowShareAt, zonedMs } from '../src/maplayers.js';

// a flat map of 8 x 6 km whose middle is the middle of the grid, with the grid's steps turned a little against north
const geo = { W: 8000, H: 6000, toLocal: (lat, lon) => [4000 + (lon + 106) * 85000, 3000 + (lat - 40) * 111000], elev: () => 2000 };
const TOP = 3000, BOT = 2000, TZ = 'America/Denver', NODES = [-3, -1, 0, 1, 3];
const time = Array.from({ length: 48 }, (_, i) => `2027-01-${10 + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`);
const site = (t, snow, rain) => ({ current: { time: time[0] }, hourly: { time, temperature_2m: time.map(() => t), snowfall: time.map(() => snow), rain: time.map(() => rain) } });
/** cm of snow an hour at a point, by its step along the two axes */
const gridOf = (f, nodes = NODES) => {
  const row = nodes.flatMap((j) => nodes.map((i) => f(i, j)));
  return { v: 1, t0: zonedMs(time[0], TZ), n: 48, nodes, at: { lat: 40, lon: -106, di: [0.002, 0.029], dj: [0.0225, -0.0026] }, cold: time.map(() => row), wet: time.map(() => row) };
};
const at = (i, j, g) => geo.toLocal(g.at.lat + i * g.at.di[0] + j * g.at.dj[0], g.at.lon + i * g.at.di[1] + j * g.at.dj[1]);
const dayOf = (g, o = {}) => fallDay({ grid: g, geo, summit: site(-8, 1, 0), base: site(-2, 1, 0), top: TOP, bot: BOT, tz: TZ, date: '2027-01-10', at: at(0, 0, g), lo: 1700, hi: 3300, ...o });
const WHOLE = { upTo: Infinity };

describe('snow and rain from place to place', () => {
  it('gives each point its own forecast amount, and the summit the number of the forecast', () => {
    const g = gridOf((i) => 1 + i * 0.2), f = fallOver(dayOf(g), WHOLE);
    for (const i of [-3, 0, 3]) for (const j of NODES) expect(amountAt(f, ...at(i, j, g), 2500).snow).toBeCloseTo(24 * (1 + i * 0.2), 2);
    expect(amountAt(f, ...at(0, 0, g), TOP).snow).toBeCloseTo(24, 3);
    expect(amountAt(f, ...at(0, 0, g), TOP).rain).toBe(0);
  });
  it('is smooth between the points and never above or below them', () => {
    const g = gridOf((i, j) => (i === 0 && j === 0 ? 3 : i === 3 ? 0 : 1)), f = fallOver(dayOf(g, { summit: site(-8, 3, 0) }), WHOLE);
    let last = null;
    for (let x = -4; x <= 4; x += 0.1) for (const j of [-2, 0, 0.5]) {
      const v = amountAt(f, ...at(x, j, g), 2500).snow;
      expect(v).toBeGreaterThanOrEqual(-1e-4); expect(v).toBeLessThanOrEqual(72.001);
      if (j === 0.5) { if (last != null) expect(Math.abs(v - last)).toBeLessThan(10); last = v; }
    }
    expect(amountAt(f, ...at(9, 0, g), 2500).snow).toBeCloseTo(amountAt(f, ...at(3, 0, g), 2500).snow, 5);   // past the grid: its edge goes on
  });
  it('raises or lowers the whole map by one factor to agree with the summit, and at most twofold', () => {
    const g = gridOf((i) => 2 + i * 0.5), f = fallOver(dayOf(g, { summit: site(-8, 1.5, 0), base: site(-8, 1.5, 0) }), WHOLE);
    expect(amountAt(f, ...at(0, 0, g), TOP).snow).toBeCloseTo(36, 3);
    expect(amountAt(f, ...at(3, 0, g), TOP).snow).toBeCloseTo(36 * 3.5 / 2, 2);
    expect(dayOf(g, { summit: site(-8, 9, 0), base: site(-8, 9, 0) }).ratio).toBe(2);
    expect(dayOf(g, { summit: site(-8, 0, 0), base: site(-8, 0, 0) }).ratio).toBe(0.5);
  });
  it('splits snow and rain by the height of the ground, all over the map', () => {
    const g = gridOf((i) => 1 + i * 0.1), f = fallOver(dayOf(g, { summit: site(-4, 1, 0), base: site(6, 0, 1) }), WHOLE);
    for (const i of [-3, 0, 3]) {
      const high = amountAt(f, ...at(i, 1, g), 3000), low = amountAt(f, ...at(i, 1, g), 2000), mid = amountAt(f, ...at(i, 1, g), 2500);
      expect(high.rain).toBeCloseTo(0, 5); expect(low.snow).toBeCloseTo(0, 5);
      expect(mid.snow).toBeGreaterThan(3); expect(mid.rain).toBeGreaterThan(3);
      expect(high.snow).toBeCloseTo(low.rain, 2);
    }
  });
  it('adds up to the chosen moment, or takes the moment alone', () => {
    const g = gridOf(() => 1), d = dayOf(g), snow = (part) => amountAt(fallOver(d, part), ...at(0, 0, g), TOP).snow;
    expect(snow({ upTo: 6.5 })).toBeCloseTo(6.5, 3); expect(snow({ upTo: 0 })).toBe(0);
    expect(snow({ upTo: 24 })).toBeCloseTo(24, 3); expect(snow({ upTo: 30 })).toBeCloseTo(24, 3);   // the next day is not added
    expect(snow({ at: 5.25 })).toBeCloseTo(1, 4); expect(snow({ at: 23.5 })).toBeCloseTo(1, 4);
  });
  it('never takes an unknown point for a dry one', () => {
    const g = gridOf(() => 1);
    g.cold = g.cold.map((r, h) => r.map((v, p) => (p === 6 || (p === 24 && h === 3) ? null : v)));
    const f = fallOver(dayOf(g), WHOLE);
    for (const i of NODES) for (const j of NODES) expect(amountAt(f, ...at(i, j, g), 2500).snow).toBeCloseTo(24, 3);
    g.cold[7] = null;   // an hour no point knows: that day is not drawn from the grid, the next one is
    expect(dayOf(g)).toBe(null); expect(dayOf(g, { date: '2027-01-11' })).toBeTruthy();
    const few = gridOf(() => 1); few.cold = few.cold.map((r) => r.map((v, p) => (p < 9 ? null : v)));
    expect(dayOf(few)).toBe(null);
    expect(dayOf({ ...gridOf(() => 1), t0: zonedMs(time[0], TZ) - 30 * 3600e3 }, { date: '2027-01-11' })).toBe(null);   // the grid ends before it
  });
  it('finds its hours by the clock, not by their place in the list', () => {
    const g = gridOf(() => 0);
    g.cold = g.cold.map((_, h) => (h === 10 ? Array(25).fill(5) : 0)); g.wet = g.cold; g.t0 -= 4 * 3600e3;
    const s = site(-8, 0, 0); s.hourly.snowfall[6] = 5;
    const d = dayOf(g, { summit: s, base: s });
    expect(amountAt(fallOver(d, { upTo: 6 }), ...at(0, 0, g), TOP).snow).toBe(0);
    expect(amountAt(fallOver(d, { upTo: 7 }), ...at(0, 0, g), TOP).snow).toBeCloseTo(5, 3);
  });
  it('a dry summit or base goes by its temperature', () => {
    expect(snowShareAt(3000, site(-5, 0, 0), site(6, 0, 0), 0, TOP, BOT)).toBe(1);
    expect(snowShareAt(2000, site(-5, 0, 0), site(6, 0, 0), 0, TOP, BOT)).toBe(0);
    expect(snowShareAt(2000, site(-5, 0, 0), site(null, 0, 0), 0, TOP, BOT)).toBe(null);
  });
  it('turns away an answer it cannot read', () => {
    const g = gridOf(() => 1);
    expect(validGrid(g)).toBe(g);
    for (const bad of [null, {}, { ...g, v: 2 }, { ...g, nodes: [0] }, { ...g, at: null }, { ...g, cold: null }, { error: 'x' }]) expect(validGrid(bad)).toBe(null);
  });
  it('puts the corners of the grid at the corners of the picture', () => {
    const g = gridOf(() => 1), { u, v } = gridPlace(g, geo), [x, y] = at(3, -3, g);
    expect(u[0] * x + u[1] * y + u[2]).toBeCloseTo(1, 9); expect(v[0] * x + v[1] * y + v[2]).toBeCloseTo(0, 9);
    expect(fallOver(dayOf(g), WHOLE).data).toHaveLength(PLACES * PLACES * LEVELS * 2);
  });
  it('the scales for the map hold the same colours as the numbers', () => {
    for (const hourly of [false, true]) {
      const s = fallStrip(hourly);
      for (const x of [1, 3, 7]) for (const [row, a] of [[0, { snow: x, rain: 0 }], [1, { snow: 0, rain: x }]]) {
        const i = Math.round((Math.log2(1 + x / s.knee) / s.span) * (s.n - 1)), want = precipColour(a, hourly);
        for (let c = 0; c < 3; c++) expect(Math.abs(s.data[(row * s.n + i) * 4 + c] - want[c])).toBeLessThan(6);
      }
    }
    expect(fallRange([{ snow: 3, rain: 0 }, { snow: 9, rain: 1 }])).toEqual({ snow: [3, 9], rain: [0, 1] });
  });
  it('10 and 13 inches of snow can be told apart, as can 4 and 6', () => {
    const far = (a, b) => { const [x, y] = [a, b].map((v) => precipColour({ snow: v * 2.54, rain: 0 })); return Math.hypot(...[0, 1, 2].map((i) => x[i] - y[i])); };
    expect(far(10, 13)).toBeGreaterThan(25); expect(far(4, 6)).toBeGreaterThan(40); expect(far(1, 2)).toBeGreaterThan(40);
  });
});

describe('the snow and rain panel with a grid', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  function open(answer) {
    vi.useFakeTimers({ toFake: ['Date'], now: zonedMs(time[0], TZ) });
    const els = {}, el = (id) => (els[id] ||= { dataset: {}, style: { setProperty() {} }, innerHTML: '', offsetHeight: 0, focus() {}, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, contains: () => false, querySelector: () => null });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    vi.stubGlobal('document', { querySelector: (s) => (s.startsWith('#layer') ? el(s) : null), body: el('body'), documentElement: el('html'), activeElement: null, addEventListener() {} });
    const map = { mode: '3d', layer: null, probe: null, layerRange: () => [1700, 3300], setLayer(l) { this.layer = l; }, setProbe(p) { this.probe = p; }, layerSpots: () => [[500, 500, 2000], [4000, 3000, 2900], [7500, 5500, 2500]] };
    const asked = [], f = (v) => `${+v.toFixed(1)}`;
    const ui = createLayersUi({ prefs: { get: (k, x) => x, set() {} }, map: () => map, geo: () => geo, place: () => ({ id: 'x', tz: TZ, lat: 40, lon: -106, top: TOP, base: BOT }), weather: () => ({ data: { at: 1, summit: site(-8, 1, 0), base: site(-2, 1, 0) } }),
      refresh() {}, pass: () => true, upsell() {}, busy: () => false, changed() {}, snowMap: (id) => { asked.push(id); return answer(); }, fmt: { temp: f, wind: f, snow: f, snowHour: f, rain: f, height: f, time: (h) => `${h}:00`, day: (x) => x } });
    return { ui, map, asked, html: () => els['#layer-panel'].innerHTML, soon: () => new Promise((r) => { setTimeout(r, 0); }) };
  }
  it('is drawn by height while the grid loads, and says so; then from the grid, with the range on the map', async () => {
    const { ui, map, asked, html, soon } = open(() => Promise.resolve(gridOf((i) => 1 + i * 0.2)));
    ui.act('layer-pick', { id: 'temp' });
    expect(asked).toEqual([]);   // only the layer that needs it asks
    ui.act('layer-pick', { id: 'snow' });
    expect(map.layer.ramp).toBeTruthy(); expect(html()).toContain('By height for now');
    await soon();
    expect(map.layer.fall).toBeTruthy(); expect(html()).not.toContain('By height');
    const [lo, hi] = /Snow <b>([\d.]+) – ([\d.]+)</.exec(html()).slice(1).map(Number);
    expect(lo).toBeLessThan(21); expect(hi).toBeGreaterThan(27); expect(html()).not.toContain('Summit'); expect(html()).not.toContain('💧');
    ui.render(); ui.act('layer-pick', { id: 'snow' }); ui.act('layer-pick', { id: 'snow' });
    expect(asked).toEqual(['x']);   // one copy for an hour
  });
  it('reads the amount at a tapped spot, and takes the label away with the layer', async () => {
    const { ui, map, soon } = open(() => Promise.resolve(gridOf(() => 1)));
    expect(ui.probe(4000, 3000)).toBe(false);
    ui.act('layer-pick', { id: 'snow' }); await soon();
    expect(ui.probe(4000, 3000)).toBe(true); expect(map.probe.text).toBe('❄ 24');
    ui.act('layer-by', { i: '1' });
    expect(map.probe.text).toBe('❄ 1');
    ui.act('layer-pick', { id: 'wind' });
    expect(map.probe).toBe(null);
  });
  it('stays by height and says so when the grid does not come', async () => {
    for (const answer of [() => Promise.resolve(null), () => Promise.reject(new Error('no signal'))]) {
      const { ui, map, html, soon } = open(answer);
      ui.act('layer-pick', { id: 'snow' }); await soon();
      expect(map.layer.ramp).toBeTruthy(); expect(html()).toContain('By height only: there is no forecast for each place now.');
      expect(ui.probe(4000, 3000)).toBe(true); expect(map.probe.text).toBe('❄ 24');
    }
  });
});
