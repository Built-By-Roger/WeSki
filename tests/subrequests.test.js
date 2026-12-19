// What one Worker call costs of the free plan's 50 subrequests (overseer review of #557): the same outside address is
// asked once per call even when two parts of the call want it, and the model files are read from R2 without the cache.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { cachedJson, cachedText, forgetShared } from '../worker/weather-util.js';
import { r2Text, forgetModels } from '../worker/sources/models.js';

function coldWorker() {
  const n = { match: 0, put: 0, fetch: 0 };
  vi.stubGlobal('caches', { default: { match: async () => { n.match++; return undefined; }, put: async () => { n.put++; } } });
  vi.stubGlobal('fetch', vi.fn(async () => { n.fetch++; return new Response('{"a":1}', { status: 200 }); }));
  return n;
}

afterEach(() => { vi.unstubAllGlobals(); forgetShared(); forgetModels(); });

describe('one address, one ask', () => {
  it('the NWS point asked by the forecast and by the history capture costs 3 subrequests, not 6', async () => {
    const n = coldWorker();
    const url = 'https://api.weather.gov/points/44.5376,-72.8142';
    const [a, b] = await Promise.all([cachedJson(url, 86400), cachedJson(url, 86400, { accept: 'application/geo+json' })]);
    expect(a).toEqual({ a: 1 });
    expect(b).toEqual({ a: 1 });
    expect(a).not.toBe(b); // each caller has its own copy
    expect(n).toEqual({ match: 1, put: 1, fetch: 1 });
    await cachedText('https://x.invalid/t.csv', 60);
    await cachedText('https://x.invalid/t.csv', 60);
    expect(n.fetch).toBe(2);
  });

  it('a failure is not shared: the next ask tries again', async () => {
    const n = coldWorker();
    fetch.mockImplementationOnce(async () => { n.fetch++; return new Response('', { status: 503 }); });
    await expect(cachedJson('https://x.invalid/a', 60)).rejects.toThrow('503');
    expect(await cachedJson('https://x.invalid/a', 60)).toEqual({ a: 1 });
    expect(n.fetch).toBe(2);
  });
});

describe('model files from R2', () => {
  it('cost one R2 read each, kept in memory for their time, and never touch the cache', async () => {
    const n = coldWorker();
    let gets = 0;
    const env = { MAPS: { get: async () => { gets++; return { text: async () => '{"run":"x"}' }; } } };
    expect(await r2Text(env, 'preview/forecast/models/gfs/latest.json', 600)).toBe('{"run":"x"}');
    expect(await r2Text(env, 'preview/forecast/models/gfs/latest.json', 600)).toBe('{"run":"x"}');
    expect(gets).toBe(1);
    expect(n).toEqual({ match: 0, put: 0, fetch: 0 });
    expect(await r2Text({ MAPS: { get: async () => null } }, 'none', 600)).toBeNull();
  });
});
