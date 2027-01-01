// The snow-history keeper's two ways (issue #639): the scheduled job fetching a forecast itself and handing the finished
// record to the mountain's store must leave exactly what the store left when it fetched for itself. Recorded answers of the
// US service with its stations (Stowe), MET Norway (Hemsedal) and MET Norway with a MeteoSwiss ensemble (Zermatt).
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { keepHistory, keepSlice, historyResponse, weatherResponse, ENSEMBLE_STORE, KEEP_LANES } from '../worker/capture.js';
import { resetCatalogMemory } from '../worker/catalog.js';
import { forgetShared } from '../worker/weather-util.js';
import { flush } from '../worker/usage.js';
import { ForecastHistory } from '../worker/stores.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/${name}.json`, import.meta.url), 'utf8'));
const catalog = readFileSync(new URL('../public/forecast/catalog-index.json', import.meta.url), 'utf8');
const nws = fixture('nws-gridpoints-stowe'), stations = fixture('nws-stations-stowe'), kmvl = fixture('nws-obs-kmvl');
const zermatt = fixture('met-locationforecast-zermatt'), hemsedal = fixture('met-locationforecast-hemsedal');

const HOUR = 3600e3, SLOT = 5 * 60e3;
const NOW = Date.parse('2026-11-22T18:25:00Z');
const IDS = ['stowe', 'hemsedal-skisenter', 'zermatt'];
const LIMIT = 'Too many subrequests by single Worker invocation.';

class MemoryStorage {
  constructor() { this.map = new Map(); this.rows = 0; }
  async get(key) { return structuredClone(this.map.get(key)); }
  async put(entries) { for (const [k, v] of Object.entries(entries)) { this.map.set(k, structuredClone(v)); this.rows++; } }
  async delete(keys) { for (const k of keys) { this.map.delete(k); this.rows++; } }
  async list({ prefix = '', start, end, limit } = {}) {
    const keys = [...this.map.keys()].filter((k) => k.startsWith(prefix) && (start == null || k >= start) && (end == null || k < end)).sort().slice(0, limit);
    return new Map(keys.map((k) => [k, this.map.get(k)]));
  }
}

/** One Durable Object per name, called like the real ones: what goes in and out is copied. `calls` lists "name method". */
function world() {
  const objects = new Map(), calls = [], usage = [];
  const env = {
    ASSETS: { fetch: async () => new Response(catalog) },
    ACCOUNTS: { idFromName: (n) => n, get: () => ({ addUsage: async (_day, batch) => { usage.push(batch); } }) },
  };
  const object = (name) => {
    if (!objects.has(name)) objects.set(name, new ForecastHistory({ storage: new MemoryStorage(), waitUntil: () => {} }, env));
    return objects.get(name);
  };
  env.FORECASTHIST = {
    idFromName: (n) => n,
    get: (name) => new Proxy({}, { get: (_, method) => async (...args) => { calls.push(`${name} ${method}`); return structuredClone(await object(name)[method](...structuredClone(args))); } }),
  };
  const stored = (name) => Object.fromEntries([...object(name).ctx.storage.map].sort(([a], [b]) => (a < b ? -1 : 1)));
  return { env, calls, usage, object, stored, rows: (name) => object(name).ctx.storage.rows };
}

/** The weather services. `round` 1 is a later forecast than round 0; `broken(url)` returns an error to throw, or a status. */
const weather = { round: 0, broken: () => null, asked: [], open: 0, most: 0 };
function answerFor(url) {
  const { round } = weather;
  if (url.includes('api.weather.gov/points')) return { properties: { ...nws.point.properties, observationStations: 'https://api.weather.gov/gridpoints/BTV/102,61/stations' } };
  if (url.endsWith('/stations')) return stations;
  if (url.includes('/observations')) return kmvl;
  if (/\/alerts\/|metalerts/.test(url)) return { features: [] };
  if (url.includes('api.weather.gov/gridpoints')) {
    const p = nws.grid.properties, shift = { ...p.temperature, values: p.temperature.values.map((v) => ({ ...v, value: v.value + round })) };
    return { properties: { ...p, temperature: shift, updateTime: new Date(Date.parse(p.updateTime) + round * 8 * HOUR).toISOString() } };
  }
  if (url.includes('locationforecast')) {
    const m = /lat=6\d\./.test(url) ? hemsedal : zermatt, p = m.properties;
    return { properties: { meta: { ...p.meta, updated_at: new Date(Date.parse(p.meta.updated_at) + round * 8 * HOUR).toISOString() }, timeseries: p.timeseries.slice(round * 8) } };
  }
  throw new Error(`unexpected ${url}`);
}

/** Every address is asked afresh: a cold cache, nothing shared from the run before. */
function cold() {
  const kept = new Map();
  vi.stubGlobal('caches', { default: { match: async (k) => kept.get(k.url)?.clone(), put: async (k, res) => { kept.set(k.url, res); } } });
  forgetShared();
}

beforeEach(() => {
  Object.assign(weather, { round: 0, broken: () => null, asked: [], open: 0, most: 0 });
  vi.stubGlobal('fetch', async (u) => {
    const url = String(u.url ?? u), bad = weather.broken(url);
    weather.asked.push(url);
    weather.most = Math.max(weather.most, ++weather.open);
    await new Promise((ok) => setTimeout(ok, 1));
    weather.open--;
    if (bad instanceof Error) throw bad;
    return bad ? new Response('', { status: bad }) : new Response(JSON.stringify(answerFor(url)));
  });
  resetCatalogMemory();
  cold();
  vi.spyOn(console, 'error').mockImplementation(() => {});
  vi.spyOn(console, 'log').mockImplementation(() => {});
});
afterEach(() => { vi.unstubAllGlobals(); vi.restoreAllMocks(); });

/** The keeper as it was before #639: every mountain fetched and recorded inside its own store. */
const oldWay = (env, ids, now) => Promise.all(keepSlice(ids, now).map((id) => env.FORECASTHIST.get(id).keep(id, now)));
const history = async (w, id, now) => (await historyResponse(id, w.env, now)).json();

/** Three recordings: two different forecasts, and one 10 minutes after the second, which the 30 minute gate refuses. */
async function threeRuns(w, way) {
  const out = [];
  for (const [round, at] of [[0, NOW], [1, NOW + 8 * HOUR], [1, NOW + 8 * HOUR + 2 * SLOT]]) {
    weather.round = round;
    cold();
    out.push(await way(w.env, IDS, at));
  }
  return out;
}

describe('the scheduled job fetching for the stores (#639)', () => {
  it('leaves the same rows and the same /api/history as the stores fetching for themselves', async () => {
    const before = world(), after = world();
    const was = await threeRuns(before, oldWay), is = await threeRuns(after, keepHistory);
    expect(is).toEqual(was);
    expect(is[0].every((o) => o.kept)).toBe(true);
    expect(is[2].every((o) => !o.kept)).toBe(true);
    for (const id of IDS) {
      expect(JSON.stringify(after.stored(id)), id).toBe(JSON.stringify(before.stored(id)));
      expect(after.rows(id), id).toBe(before.rows(id));
      for (const at of [NOW + 8 * HOUR, NOW + 14 * HOUR]) expect(await history(after, id, at), id).toEqual(await history(before, id, at));
    }
    // the comparison is about real content: measured station hours in the USA, forecast hours still ahead everywhere
    expect(after.stored('stowe').hist.base.some((r) => r.src === 'nws-obs')).toBe(true);
    for (const id of IDS) expect(after.stored(id).hist.pending.summit.length, id).toBeGreaterThan(20);
    // and no store fetched anything: it was asked for its gate and given the record
    expect(after.calls.filter((c) => c.endsWith(' keep'))).toEqual([]);
    expect(after.calls.filter((c) => /^stowe (due|record)/.test(c))).toEqual(['stowe due', 'stowe record', 'stowe due', 'stowe record', 'stowe due']);
  });

  it('a Swiss mountain keeps its MeteoSwiss ranges beside the same history', async () => {
    const run = NOW - HOUR, site = { t: [-4, -5], t10: [-6, -7], t90: [-2, -3], p: [1, 0], p10: [0, 0], p90: [3, 1], w: [10, 12], w10: [5, 6], w90: [20, 22], g: [20, 24], g10: [10, 12], g90: [40, 44] };
    const answers = [];
    for (const way of [oldWay, keepHistory]) {
      const w = world();
      await w.object(ENSEMBLE_STORE).ctx.storage.put({ 'ms:latest': { run }, 'ms:r:zermatt': { run, ms0: run, n: 2, summit: site, base: site } });
      cold();
      await way(w.env, IDS, NOW);
      const place = JSON.parse(catalog), at = (f) => place.rows.find((r) => r[place.fields.indexOf('id')] === 'zermatt')[place.fields.indexOf(f)];
      const q = { id: 'zermatt', lat: at('lat'), lon: at('lon'), blat: at('baseLat'), blon: at('baseLon'), top: Math.round(at('top')), base: Math.round(at('base')), tz: w.stored('zermatt').meta.place.tz };
      const res = await weatherResponse(new URL(`https://x.test/api/weather?${new URLSearchParams(q)}`), w.env, { waitUntil: () => {} }, { now: NOW });
      answers.push({ weather: await res.json(), stored: w.stored('zermatt'), ensemble: w.stored(ENSEMBLE_STORE), history: await history(w, 'zermatt', NOW + 3 * HOUR) });
    }
    expect(answers[1]).toEqual(answers[0]);
    expect(answers[1].weather.ensemble.source).toBe('meteoswiss');
  });

  it('never has more than six requests open, and writes its usage counts once a run', async () => {
    const w = world();
    flush(w.env, null, { force: true });   // what other tests counted
    w.usage.length = 0;
    await keepHistory(w.env, IDS, NOW);
    expect(KEEP_LANES * 3).toBeLessThanOrEqual(6);
    expect(weather.most).toBeLessThanOrEqual(6);
    expect(w.usage).toHaveLength(1);
    expect(w.usage[0]['out:weather']).toBe(weather.asked.length);
    expect(new Set(weather.asked).size).toBe(weather.asked.length); // no address asked twice in a run
  });
});

describe('when the scheduled job cannot do it, the stores do (#639)', () => {
  it('past the limit of outside requests nothing half fetched is recorded, and the rest is not tried here', async () => {
    const before = world(), after = world();
    await oldWay(before.env, IDS, NOW);
    cold();
    // refused only for the station measurements, a failure the recording would otherwise carry on without
    let refusing = true;
    weather.broken = (url) => (refusing && url.includes('/observations') ? new Error(LIMIT) : null);
    const keep = after.object('stowe').keep.bind(after.object('stowe'));
    after.object('stowe').keep = (...a) => { refusing = false; forgetShared(); return keep(...a); };
    const out = await keepHistory(after.env, IDS, NOW, { lanes: 1 });
    expect(out.every((o) => o.kept)).toBe(true);
    expect(after.calls).not.toContain('stowe record');
    expect(after.calls.filter((c) => c.endsWith(' keep'))).toEqual(['stowe keep', 'hemsedal-skisenter keep']);   // Zermatt came first, inside the limit
    for (const id of IDS) expect(after.stored(id), id).toEqual(before.stored(id));
  });

  it('a run that is out of time hands over what is left, and one hanging mountain holds nobody up', async () => {
    const w = world();
    expect((await keepHistory(w.env, IDS, NOW, { startMs: 0 })).every((o) => o.kept)).toBe(true);
    expect(w.calls.filter((c) => c.endsWith(' keep'))).toHaveLength(3);
    const v = world();
    cold();
    const { forecast } = await import('../worker/weather.js');
    const out = await keepHistory(v.env, IDS, NOW, { oneMs: 300, forecastFn: (url, now) => (url.searchParams.get('lat').startsWith('44.') ? new Promise(() => {}) : forecast(url, now)) });
    expect(out.every((o) => o.kept)).toBe(true);
    expect(v.calls.filter((c) => c.endsWith(' keep'))).toEqual(['stowe keep']);
  });

  it('a mountain given up on is not recorded twice when its answers come after all', async () => {
    const w = world(), { forecast } = await import('../worker/weather.js');
    let finish;
    const late = new Promise((ok) => { finish = ok; });
    await keepHistory(w.env, ['stowe'], NOW, { oneMs: 50, forecastFn: async (url, now) => { await late; return forecast(url, now); } });
    const rows = w.rows('stowe');
    finish();
    await new Promise((ok) => setTimeout(ok, 100));
    expect(w.calls).not.toContain('stowe record');
    expect(w.rows('stowe')).toBe(rows);
  });

  it('a run that was cut off is made up for by the next one, in the stores', async () => {
    const ids = [...IDS, 'jay-peak', 'alta', 'stratton', 'jackson-hole'], w = world();
    const [first, second] = [keepSlice(ids, NOW), keepSlice(ids, NOW + SLOT)];
    await w.object('_keeper').runStart(NOW / SLOT);   // started, never finished
    const out = await keepHistory(w.env, ids, NOW + SLOT);
    const both = [...new Set([...first, ...second])];
    expect(out.map((o) => o.id).sort()).toEqual([...both].sort());
    expect(out.every((o) => o.kept)).toBe(true);
    expect(w.calls.filter((c) => c.endsWith(' keep'))).toHaveLength(both.length);
    // that run finished, so the one after it works the usual way
    w.calls.length = 0;
    cold();
    await keepHistory(w.env, ids, NOW + 2 * SLOT);
    expect(w.calls.filter((c) => c.endsWith(' keep'))).toEqual([]);
  });

  it('works without its own note', async () => {
    const w = world();
    w.object('_keeper').runStart = async () => { throw new Error('down'); };
    expect((await keepHistory(w.env, IDS, NOW)).every((o) => o.kept)).toBe(true);
  });
});

describe('a source that fails (#639)', () => {
  it('leaves the same as before: the others are recorded, the failed one is not', async () => {
    const before = world(), after = world();
    weather.broken = (url) => (/locationforecast.*lat=6\d\./.test(url) ? 503 : null);
    const was = await threeRuns(before, oldWay), is = await threeRuns(after, keepHistory);
    expect(is).toEqual(was);
    expect(is[0].filter((o) => !o.kept).map((o) => o.id)).toEqual(['hemsedal-skisenter']);
    for (const id of IDS) expect(after.stored(id), id).toEqual(before.stored(id));
  });

  it('station measurements down: the forecast is recorded without them, as before', async () => {
    const before = world(), after = world();
    weather.broken = (url) => (url.includes('/observations') ? 500 : null);
    await threeRuns(before, oldWay);
    await threeRuns(after, keepHistory);
    expect(after.stored('stowe')).toEqual(before.stored('stowe'));
    expect(after.stored('stowe').hist.base.every((r) => r.src !== 'nws-obs')).toBe(true);
    expect(after.calls.filter((c) => c.endsWith(' keep'))).toEqual([]);
  });
});
