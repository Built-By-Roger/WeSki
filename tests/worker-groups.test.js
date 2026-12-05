// Group-code lookups and connections are limited per network (#223). The Worker's real fetch handler, a real ResortLog
// store on SQLite for the counts, and a stand-in group room.
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { GROUP_MISSES_PER_HOUR } from '../worker/room.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// worker/static/manifest.js is written by the build (tools/embed.mjs) and is not in git; the Worker only needs it
// for static files, which these tests do not ask for. The raw id is what the import resolves to when the file is missing.
vi.mock('./static/manifest.js', () => ({ FILES: {} }));

const { default: worker } = await import('../worker/index.js');
const { ALPHABET } = await import('../worker/room.js');
const { ResortLog } = await import('../worker/stores.js');

function fakeEnv(groups = { ABCDEF: { code: 'ABCDEF', resort: 'stowe', members: 2 } }) {
  // node:sqlite through require: Vite would strip the node: prefix of an import
  const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
  const db = new DatabaseSync(':memory:');
  const sql = { exec: (q, ...a) => (a.length || !q.includes(';') ? db.prepare(q).all(...a) : (db.exec(q), [])) };
  const gate = new ResortLog({ storage: { sql, getAlarm: async () => null, setAlarm: async () => {} } }, {});
  const logs = [];
  return {
    logs,
    IP_SALT: 'test',
    RESORTLOG: { idFromName: (id) => { logs.push(id); return id; }, get: () => gate },
    GROUPS: {
      idFromName: (code) => code,
      get: (code) => ({ info: async () => groups[code] || null, fetch: async () => new Response('socket', { status: 200 }) }),
    },
  };
}
const call = (env, path, ip, headers = {}) =>
  worker.fetch(new Request(`https://app.test${path}`, { headers: { 'cf-connecting-ip': ip, ...headers } }), env, { waitUntil() {} });

describe('guessing group codes (#223)', () => {
  it('a code lookup tells only the mountain and the member count, never a position', async () => {
    const env = fakeEnv();
    const res = await call(env, '/api/groups/abcdef', '1.2.3.4');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual({ code: 'ABCDEF', resort: 'stowe', members: 2 });
  });

  it('after many codes that find no group, that network gets 429 for lookups and connections; others do not', async () => {
    const env = fakeEnv();
    for (let i = 0; i < GROUP_MISSES_PER_HOUR; i++) expect((await call(env, '/api/groups/ZZZZZZ', '1.2.3.4')).status).toBe(404);
    expect((await call(env, '/api/groups/ZZZZZZ', '1.2.3.4')).status).toBe(429);
    expect((await call(env, '/api/groups/ABCDEF', '1.2.3.4')).status).toBe(429);   // a hit must look the same as a miss
    expect((await call(env, '/api/groups/ABCDEF/ws', '1.2.3.4', { upgrade: 'websocket' })).status).toBe(429);
    expect((await call(env, '/api/groups/ABCDEF', '5.6.7.8')).status).toBe(200);
  });

  it('connections to a missing group count as misses; a real group\'s members reconnecting never do', async () => {
    const env = fakeEnv();
    for (let i = 0; i < GROUP_MISSES_PER_HOUR * 2; i++) expect((await call(env, '/api/groups/ABCDEF/ws', '9.9.9.9', { upgrade: 'websocket' })).status).toBe(200);
    for (let i = 0; i < GROUP_MISSES_PER_HOUR; i++) await call(env, '/api/groups/ZZZZZZ/ws', '9.9.9.9', { upgrade: 'websocket' });
    expect((await call(env, '/api/groups/ABCDEF/ws', '9.9.9.9', { upgrade: 'websocket' })).status).toBe(429);
  });

  it('6-character codes keep working, in either case', async () => {
    const env = fakeEnv();
    expect((await call(env, '/api/groups/AbCdEf', '1.2.3.4')).status).toBe(200);
  });

  it('a new group gets a 6-character code from the Worker\'s own alphabet, one the lookup accepts', async () => {
    const env = fakeEnv();
    const made = [];
    env.GROUPS.get = (code) => ({ create: async () => made.push(code) > 0, info: async () => ({ code, resort: 'stowe', members: 1 }) });
    expect(ALPHABET).toHaveLength(31);
    expect(ALPHABET).not.toMatch(/[01OIL]/);
    for (let i = 0; i < 60; i++) {
      const res = await worker.fetch(new Request('https://app.test/api/groups', { method: 'POST', headers: { 'cf-connecting-ip': '1.2.3.4' } }), env, { waitUntil() {} });
      expect(res.status).toBe(200);
      const { code } = await res.json();
      expect(code).toHaveLength(6);
      expect([...code].every((c) => ALPHABET.includes(c))).toBe(true);
      expect(made.at(-1)).toBe(code);
    }
    expect((await call(env, `/api/groups/${made[0]}`, '1.2.3.4')).status).toBe(200);
  });
});
