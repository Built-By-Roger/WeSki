import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import worker from '../worker/index.js';
import { fitPlace, gather, snowMap, snowMapResponse } from '../worker/snowmap.js';
import { validGrid } from '../src/fallmap.js';
import { weatherRoute } from '../tools/preview/testsite.js';
import { routeKey } from '../worker/usage.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class {} }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it

const NOW = Date.UTC(2027, 0, 10, 15, 20), DAY0 = Date.UTC(2027, 0, 10, 7), H = 3600e3;   // 8:20 in Denver; its day starts at 7 UTC
const US = { id: 'us-hill', place: { lat: 40.457, lon: -106.805, blat: 40.457, blon: -106.805, top: 3200, base: 2100, tz: 'America/Denver' } };
const ALPS = { id: 'alps-hill', place: { lat: 46, lon: 7.7, blat: 46, blon: 7.7, top: 3200, base: 2100, tz: 'Europe/Zurich' } };
const LIST = { 'us-hill': US, 'alps-hill': ALPS }, resolve = async (env, id) => LIST[id] ?? null;
const json = (x, status = 200) => new Response(JSON.stringify(x), { status });

/** The US service: cell (100 + i, 50 + j) has 1 + i / 10 cm of snow and 1 mm of water an hour, for `hours` hours. */
function services({ cell = () => null, hours = 168, met = true } = {}) {
  const asked = { nws: 0, met: 0, now: 0, most: 0 };
  vi.stubGlobal('fetch', async (u, o) => {
    const url = new URL(u.url || u);
    expect(o.headers['user-agent']).toBe('weski-build');
    asked.now++; asked.most = Math.max(asked.most, asked.now);
    await new Promise((r) => { setTimeout(r, 1); });
    asked.now--;
    if (url.host === 'api.met.no') {
      asked.met++;
      if (!met) return json({}, 503);
      const at = Math.floor(NOW / H) * H;
      return json({ properties: { meta: { updated_at: new Date(NOW).toISOString() }, timeseries: Array.from({ length: 200 }, (_, h) => ({ time: new Date(at + h * H).toISOString(), data: { instant: { details: { air_temperature: -5, wind_speed: 2 } }, next_1_hours: { summary: { symbol_code: 'snow' }, details: { precipitation_amount: 2 } } } })) } });
    }
    asked.nws++;
    if (url.pathname.startsWith('/points/')) return json({ properties: { gridId: 'GJT', gridX: 100, gridY: 50 } });
    const [x, y] = url.pathname.split('/').pop().split(',').map(Number), i = x - 100, j = y - 50, own = cell(i, j);
    if (own) return own();
    const mid = [-106.8 + i * 0.03, 40.45 + j * 0.0225], ring = [[-1, -1], [1, -1], [1, 1], [-1, 1], [-1, -1]].map(([a, b]) => [mid[0] + a * 0.015, mid[1] + b * 0.011]);
    const all = `${new Date(DAY0).toISOString()}/P${Math.floor(hours / 24)}D${hours % 24 ? `T${hours % 24}H` : ''}`;
    return json({ geometry: { type: 'Polygon', coordinates: [ring] }, properties: { snowfallAmount: { values: [{ validTime: all, value: hours * (10 + i) }] }, quantitativePrecipitation: { values: [{ validTime: all, value: hours }] } } });
  });
  return asked;
}
const at = (g, h, i, j) => { const k = g.nodes.length, p = g.nodes.indexOf(j) * k + g.nodes.indexOf(i); return Array.isArray(g.cold[h]) ? g.cold[h][p] : g.cold[h]; };
beforeEach(() => { vi.spyOn(console, 'error').mockImplementation(() => {}); });
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

describe('/api/snowmap', () => {
  it('reads 25 cells of the US grid, a few at a time, and says where they are', async () => {
    const asked = services(), g = await snowMap(US, NOW);
    expect(validGrid(g)).toBe(g);
    expect(asked).toMatchObject({ nws: 26, met: 0 }); expect(asked.most).toBeLessThanOrEqual(6);
    expect(g).toMatchObject({ source: 'nws', fill: null, t0: DAY0, n: 168, nodes: [-3, -1, 0, 1, 3], missing: 0 });
    expect(at(g, 12, 3, 0)).toBe(1.3); expect(at(g, 12, -3, 1)).toBe(0.7); expect(g.wet[12][0]).toBe(1);
    expect(g.at.lat).toBeCloseTo(40.45, 4); expect(g.at.di[1]).toBeCloseTo(0.03, 5); expect(g.at.dj[0]).toBeCloseTo(0.0225, 5);
  });
  it('leaves a missing cell unknown, never dry', async () => {
    const asked = services({ cell: (i, j) => (i === 3 && j === 3 ? () => json({}, 500) : i === -1 && j === 0 ? () => json({ properties: {} }) : null) }), g = await snowMap(US, NOW);
    expect(at(g, 12, 3, 3)).toBe(null); expect(at(g, 12, -1, 0)).toBe(null); expect(at(g, 12, 0, 0)).toBe(1);
    expect(g.wet[12][24]).toBe(null); expect(g.missing).toBeGreaterThan(0);
    expect(asked.nws).toBe(27);   // the cell that failed was asked twice
  });
  it('takes the hours past the US amounts from MET Norway, whole hours only', async () => {
    const asked = services({ hours: 72, cell: (i) => (i === 3 ? () => json({}, 404) : null) }), g = await snowMap(US, NOW);
    expect(asked.met).toBe(9); expect(g.fill).toBe('met');
    expect(at(g, 71, 0, 0)).toBe(1); expect(at(g, 71, 3, 0)).toBe(null);   // the two services are never side by side
    expect(at(g, 72, 0, 0)).toBe(2); expect(at(g, 72, 3, 0)).toBe(2); expect(at(g, 167, -3, -3)).toBe(2);
  });
  it('leaves those hours unknown when MET Norway does not answer', async () => {
    services({ hours: 72, met: false });
    const g = await snowMap(US, NOW);
    expect(g.cold[71]).toHaveLength(25); expect(g.cold[72]).toBe(null); expect(g.wet[100]).toBe(null); expect(g.missing).toBe(96 * 25);
  });
  it('uses nine points of MET Norway elsewhere and where the US service fails', async () => {
    for (const where of [ALPS, US]) {
      const asked = services({ cell: () => () => json({}, 503) }), g = await snowMap(where, NOW);
      expect(g).toMatchObject({ source: 'met', fill: null, nodes: [-1, 0, 1] }); expect(asked.met).toBe(9);
      expect(asked.nws).toBeLessThanOrEqual(where === US ? 13 : 0);   // it stops asking a service that does not answer
      expect(at(g, 20, 1, 1)).toBe(2); expect(g.at.dj[0] * 111.32).toBeCloseTo(7.5, 2);
      if (where === US) expect(g.cold[3]).toBe(null);   // before MET's first hour: unknown
      expect(g.missing).toBe(0);
    }
  });
  it('gives up when nothing answers, and answers in time with what came when a source is slow', async () => {
    services({ cell: () => () => json({}, 503), met: false });
    expect(await snowMap(US, NOW)).toBe(null);
    const t = Date.now(), { got } = await gather([1, 2, 3], (n) => (n === 2 ? new Promise(() => {}) : Promise.resolve(n)), 60);
    expect(got).toEqual([1, null, 3]); expect(Date.now() - t).toBeLessThan(1000);
  });
  it('needs points that are not in one line to know where the grid lies', () => {
    expect(fitPlace([{ i: 0, j: 0, lat: 1, lon: 1 }, { i: 1, j: 0, lat: 1, lon: 2 }])).toBe(null);
  });
  it('knows only listed mountains, keeps one answer for everyone and a partial one only for minutes', async () => {
    const kept = new Map(), ctx = { waitUntil: (p) => p };
    vi.stubGlobal('caches', { default: { match: async (k) => kept.get(k.url)?.clone(), put: async (k, r) => { kept.set(k.url, r); } } });
    const asked = services(), allow = vi.fn(async () => true), ask = (id, o = {}) => snowMapResponse(id, {}, ctx, { now: NOW, resolve, allow, ...o });
    expect((await ask('nowhere')).status).toBe(404); expect(asked.nws).toBe(0); expect(allow).not.toHaveBeenCalled();
    const first = await ask('us-hill'), body = await first.text();
    expect(first.status).toBe(200); expect(body.length).toBeLessThan(60000);
    const n = asked.nws, again = await ask('us-hill');
    expect(await again.text()).toBe(body); expect(asked.nws).toBe(n); expect(allow).toHaveBeenCalledTimes(1);
    expect(kept.get('https://weather.invalid/snowmap/1/us-hill').headers.get('cache-control')).toContain('3600');
    expect((await ask('alps-hill', { allow: async () => false })).status).toBe(429);
    expect((await ask('alps-hill', { make: async () => null })).status).toBe(502);
    expect((await ask('alps-hill', { make: async () => { throw new Error('x'); } })).status).toBe(502);
    expect(kept.has('https://weather.invalid/snowmap/1/alps-hill')).toBe(false);
    await ask('alps-hill', { make: async () => ({ v: 1, missing: 3 }) });
    expect(kept.get('https://weather.invalid/snowmap/1/alps-hill').headers.get('cache-control')).toContain('300');
  });
  it('is served, counted with the weather, and runs on the test site', async () => {
    const res = await worker.fetch(new Request('https://app.test/api/snowmap/no-such-mountain'), { ASSETS: { fetch: async () => json({ fields: ['id', 'lat', 'lon', 'baseLat', 'baseLon', 'top', 'base', 'tz'], rows: [], tz: [] }) } }, { waitUntil() {} });
    expect(res.status).toBe(404); expect(await res.json()).toEqual({ error: 'unknown mountain' });
    expect(routeKey('/api/snowmap/vail', 'GET')).toBe('req:weather'); expect(weatherRoute('GET', '/api/snowmap/vail')).toBe(true);
  });
});
