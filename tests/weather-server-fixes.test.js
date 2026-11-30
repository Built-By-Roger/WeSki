// The five weather-server bugs of issue #221.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cachedJson, hourGrid, localParts } from '../worker/weather-util.js';
import { met } from '../worker/sources/met.js';
import { ensembleStep } from '../worker/meteoswiss.js';
import { count } from '../worker/usage.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));

const HOUR = 3600e3;

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

/** A stand-in for Cloudflare's cache: a Map of url → body. */
function memoryCache() {
  const store = new Map();
  return {
    store,
    default: {
      async match(req) { return store.has(req.url) ? new Response(store.get(req.url)) : undefined; },
      async put(req, res) { store.set(req.url, await res.text()); },
    },
  };
}

describe('cachedJson', () => {
  it('does not cache a malformed answer, so the next call fetches again', async () => {
    const cache = memoryCache();
    vi.stubGlobal('caches', cache);
    let calls = 0;
    vi.stubGlobal('fetch', async () => { calls++; return new Response(calls === 1 ? '{"broken": ' : '{"ok": true}'); });
    await expect(cachedJson('https://example.test/points', 86400)).rejects.toThrow();
    expect(cache.store.size).toBe(0);
    expect(await cachedJson('https://example.test/points', 86400)).toEqual({ ok: true });
    expect(cache.store.size).toBe(1);
    expect(await cachedJson('https://example.test/points', 86400)).toEqual({ ok: true }); // from the cache
    expect(calls).toBe(2);
  });
});

describe('hourGrid', () => {
  it('starts at the first hour of the local day when that day has no midnight (Chile, clocks forward)', () => {
    // America/Santiago goes from 00:00 straight to 01:00 on 2026-09-06
    const now = Date.UTC(2026, 8, 6, 15);
    const g = hourGrid('America/Santiago', now);
    expect(g).toHaveLength(168);
    expect(localParts(g[0], 'America/Santiago')).toMatchObject({ date: '2026-09-06', hour: 1 });
    expect(localParts(g[0] - HOUR, 'America/Santiago').date).toBe('2026-09-05');
  });
  it('still starts at midnight on an ordinary day and on the day clocks go back', () => {
    expect(localParts(hourGrid('America/Santiago', Date.UTC(2026, 8, 7, 15))[0], 'America/Santiago')).toMatchObject({ date: '2026-09-07', hour: 0 });
    expect(localParts(hourGrid('America/New_York', Date.UTC(2026, 10, 1, 15))[0], 'America/New_York')).toMatchObject({ date: '2026-11-01', hour: 0 });
  });
});

describe('MET Norway precipitation', () => {
  const answer = (sym, t, mm) => {
    const t0 = Date.UTC(2026, 11, 1, 0);
    const timeseries = Array.from({ length: 30 }, (_, i) => ({
      time: new Date(t0 + i * HOUR).toISOString(),
      data: {
        instant: { details: { air_temperature: t, wind_speed: 3, cloud_area_fraction: 90 } },
        next_1_hours: { summary: { symbol_code: sym }, details: { precipitation_amount: mm } },
      },
    }));
    return { properties: { meta: { updated_at: new Date(t0).toISOString() }, timeseries } };
  };
  const hourOf = async (sym, t, mm) => {
    vi.stubGlobal('fetch', async () => new Response(JSON.stringify(answer(sym, t, mm))));
    const grid = hourGrid('UTC', Date.UTC(2026, 11, 1, 5));
    const { hours } = await met.fetchPoint(46, 7.7, 2000, 'UTC', grid);
    return hours[5];
  };
  it('counts sleet below freezing once, as snow', async () => {
    const h = await hourOf('sleet', -2, 2);
    expect(h.snow + h.rain).toBeCloseTo(2, 6);
    expect(h.snow).toBe(2);
    expect(h.rain).toBe(0);
  });
  it('splits sleet above freezing half and half, and keeps rain and snow as they were', async () => {
    const s = await hourOf('sleet', 1, 2);
    expect([s.snow, s.rain]).toEqual([1, 1]);
    const r = await hourOf('rain', 3, 2);
    expect([r.snow, r.rain]).toEqual([0, 2]);
    const w = await hourOf('snow', 1, 2);
    expect([w.snow, w.rain]).toEqual([2, 0]);
  });
});

describe('MeteoSwiss scheduled job', () => {
  class MemoryStorage {
    constructor() { this.map = new Map(); }
    async get(key) { return this.map.get(key); }
    async put(k, v) { const e = typeof k === 'object' ? Object.entries(k) : [[k, v]]; for (const [a, b] of e) this.map.set(a, structuredClone(b)); }
  }
  it('carries on with an unfinished run older than 3 hours when no newer run is published', async () => {
    const storage = new MemoryStorage();
    const run = Date.UTC(2026, 10, 23, 15);
    await storage.put('ms:state', { run, ms0: run, n: 4, done: {}, startedAt: run, complete: false });
    const calls = [];
    // HEAD finds no run at all; the parameter file itself fails, which shows the step went on to read it
    const fetchFn = async (url, init = {}) => { calls.push(init.method ?? 'GET'); return new Response('missing', { status: 404 }); };
    await expect(ensembleStep(storage, fetchFn, run + 4 * HOUR)).rejects.toThrow();
    expect(calls).toContain('GET');
    expect((await storage.get('ms:state')).run).toBe(run);
  });
  it('still says nothing to do when the stored run is complete and none is newer', async () => {
    const storage = new MemoryStorage();
    const run = Date.UTC(2026, 10, 23, 15);
    await storage.put('ms:state', { run, ms0: run, n: 4, done: {}, startedAt: run, complete: true });
    const out = await ensembleStep(storage, async () => new Response('missing', { status: 404 }), run + 13 * HOUR);
    expect(out).toMatchObject({ action: 'none', reason: 'no run published' });
  });
});

describe('usage counts from the history keeper', () => {
  it('writes the keeper\'s outside fetches to the usage counts when it is done', async () => {
    const { ForecastHistory } = await import('../worker/stores.js');
    const added = [];
    const env = { ACCOUNTS: { idFromName: () => 'main', get: () => ({ addUsage: async (day, batch) => { added.push(batch); } }) } };
    const waits = [];
    const obj = new ForecastHistory({ storage: {}, waitUntil: (p) => waits.push(p) }, env);
    count('out:weather', 3);
    await obj.keep('no-such-resort', Date.UTC(2026, 10, 30, 12));
    await Promise.all(waits);
    expect(added.some((b) => b['out:weather'] >= 3)).toBe(true);
  });
});
