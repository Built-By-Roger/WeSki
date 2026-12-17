// The Worker's public routes (worker/index.js), called with stand-in Durable Objects.
import { describe, it, expect, vi } from 'vitest';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// worker/static/manifest.js is written by the build (tools/embed.mjs) and is not in git; the Worker only needs it
// for static files, which these tests do not ask for. The raw id is what the import resolves to when the file is missing.
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it

const worker = (await import('../worker/index.js')).default;

/** A stand-in for env with ResortLog stores that record which mountains were opened. */
function fakeEnv() {
  const opened = [];
  const store = { heat: async () => ({ days: 0 }), reports: async () => [], problems: async () => [] };
  return {
    opened,
    RESORTLOG: { idFromName: (id) => { opened.push(id); return id; }, get: () => store },
  };
}
const call = (env, path, init) => worker.fetch(new Request(`https://app.test${path}`, init), env, { waitUntil() {} });

describe('public map-help and report addresses (#226)', () => {
  for (const path of ['/api/heat/', '/api/reports/', '/api/reports/%s/problems']) {
    const url = (id) => (path.includes('%s') ? path.replace('%s', id) : path + id);
    it(`${url('<id>')} answers 404 for a made-up mountain and opens no store`, async () => {
      const env = fakeEnv();
      const res = await call(env, url('not-a-real-mountain'));
      expect(res.status).toBe(404);
      expect(env.opened).toEqual([]);
    });
    it(`${url('<id>')} still answers for a mountain in the app`, async () => {
      const env = fakeEnv();
      const res = await call(env, url('stowe'));
      expect(res.status).toBe(200);
      expect(env.opened).toEqual(['stowe']);
    });
  }
});
