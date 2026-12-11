// Group-code lookups and connections are limited per network (#223). The Worker's real fetch handler, a real ResortLog
// store on SQLite for the counts, and a stand-in group room.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { GROUP_MISSES_PER_HOUR, SAVE_MS, SEND_MS, IDLE_MS } from '../worker/room.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// worker/static/manifest.js is written by the build (tools/embed.mjs) and is not in git; the Worker only needs it
// for static files, which these tests do not ask for. The raw id is what the import resolves to when the file is missing.
vi.mock('./static/manifest.js', () => ({ FILES: {} }));

const { default: worker, GroupRoom } = await import('../worker/index.js');
const { ALPHABET } = await import('../worker/room.js');
const { weatherResponse } = await import('../worker/capture.js');
const { elevationResponse } = await import('../worker/elevation.js');
const { sha256 } = await import('../worker/accounts.js');
const { ResortLog, GROUP_MISSES_ALL_PER_HOUR, GROUP_MISSES_BEFORE_ALL, NET_PER_HOUR } =await import('../worker/stores.js');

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

  it('once codes that find no group pile up across all networks, networks with several misses wait; a typo or two never does', async () => {
    const env = fakeEnv();
    const per = GROUP_MISSES_PER_HOUR - 1;
    for (let n = 0; n * per < GROUP_MISSES_ALL_PER_HOUR; n++) {
      for (let i = 0; i < per; i++) await call(env, '/api/groups/ZZZZZZ', `10.0.${n}.1`);
    }
    expect((await call(env, '/api/groups/ABCDEF', '10.0.0.1')).status).toBe(429);
    expect((await call(env, '/api/groups/ABCDEF/ws', '10.0.0.1', { upgrade: 'websocket' })).status).toBe(429);
    expect((await call(env, '/api/groups/ABCDEF', '5.6.7.8')).status).toBe(200);
    for (let i = 0; i < GROUP_MISSES_BEFORE_ALL; i++) expect((await call(env, '/api/groups/ZZZZZZ', '5.6.7.8')).status).toBe(404);
    expect((await call(env, '/api/groups/ZZZZZZ', '5.6.7.8')).status).toBe(429);
    expect((await call(env, '/api/groups/ZZZZZZ', '9.8.7.6')).status).toBe(404);
    expect((await call(env, '/api/groups/ABCDEF', '9.8.7.6')).status).toBe(200);
    expect((await call(env, '/api/groups/ABCDEF/ws', '9.8.7.6', { upgrade: 'websocket' })).status).toBe(200);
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

describe('weather and elevation requests per network', () => {
  const WEATHER = '/api/weather?lat=44.53&lon=-72.78&top=1100&base=400&tz=America/New_York';
  const ELEVATION = '/api/elevation?lat=44.53&lon=-72.78';
  const fakeCaches = () => {
    const saved = new Map();
    return { saved, default: { match: async (r) => saved.get(r.url)?.clone(), put: async (r, res) => { saved.set(r.url, res); } } };
  };
  afterEach(() => vi.unstubAllGlobals());

  it('elevation: a network gets 429 after its hourly share of uncached answers; another network is still answered', async () => {
    vi.stubGlobal('fetch', async () => new Response('down', { status: 500 }));
    const env = fakeEnv();
    for (let i = 0; i < NET_PER_HOUR.elevation; i++) expect((await call(env, ELEVATION, '1.2.3.4')).status).toBe(502);
    const refused = await call(env, ELEVATION, '1.2.3.4');
    expect(refused.status).toBe(429);
    expect(await refused.json()).toEqual({ error: 'too_many' });
    expect((await call(env, ELEVATION, '5.6.7.8')).status).toBe(502);
    expect(env.logs).toContain('_public');
  });

  it('weather: refused once the share is used, and a place answered in the last minutes is never counted', async () => {
    vi.stubGlobal('caches', fakeCaches());
    const jobs = [], ctx = { waitUntil: (p) => jobs.push(p) };
    const forecastFn = async () => ({ source: 'test' });
    let asked = 0;
    const allow = async () => ++asked <= 1;
    const url = (lat) => new URL(`https://app.test/api/weather?lat=${lat}&lon=-72.78&top=1100&base=400&tz=UTC`);
    expect((await weatherResponse(url(44.53), {}, ctx, { forecastFn, allow })).status).toBe(200);
    await Promise.all(jobs);
    for (let i = 0; i < 5; i++) expect((await weatherResponse(url(44.53), {}, ctx, { forecastFn, allow })).status).toBe(200);
    expect(asked).toBe(1);
    const refused = await weatherResponse(url(45.1), {}, ctx, { forecastFn, allow });
    expect(refused.status).toBe(429);
    expect(asked).toBe(2);
    await weatherResponse(new URL('https://app.test/api/weather?lat=x'), {}, ctx, { forecastFn, allow });
    expect(asked).toBe(2);
  });

  it('elevation: a cached answer is never counted', async () => {
    const c = fakeCaches();
    vi.stubGlobal('caches', c);
    c.saved.set('https://elevation.invalid/v1/44.5300/-72.7800', new Response(JSON.stringify({ elevation: 900 })));
    let asked = 0;
    const res = await elevationResponse(new URL(`https://app.test${ELEVATION}`), { allow: async () => { asked++; return false; } });
    expect(res.status).toBe(200);
    expect(asked).toBe(0);
  });

  it('a limit store that fails lets weather and elevation through', async () => {
    vi.stubGlobal('fetch', async () => new Response('down', { status: 500 }));
    const env = fakeEnv();
    env.RESORTLOG.get = () => ({ netAllow: async () => { throw new Error('object restarting'); } });
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect((await call(env, ELEVATION, '1.2.3.4')).status).toBe(502);
      expect((await call(env, WEATHER, '1.2.3.4')).status).toBe(502);
    } finally { log.mockRestore(); }
  });
});

describe('the free day without the network secret', () => {
  it('still starts, and the network key it keeps is not the plain hash of the address', async () => {
    const started = [];
    const env = { ...fakeEnv(), IP_SALT: undefined, ACCOUNTS: { idFromName: () => 'main', get: () => ({ addUsage: async () => {}, startTrial: async (s, key) => { started.push(key); return { ok: true }; } }) } };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const res = await worker.fetch(new Request('https://app.test/api/trial', { method: 'POST', headers: { 'cf-connecting-ip': '1.2.3.4' } }), env, { waitUntil() {} });
      expect(res.status).toBe(200);
      expect(started).toHaveLength(1);
      expect(started[0]).toMatch(/^[0-9a-f]{16}$/);
      expect(started[0]).not.toBe((await sha256('1.2.3.4:free-day')).slice(0, 16));
    } finally { log.mockRestore(); }
  });
});

// The group's own room (#318): a stand-in for Cloudflare's storage, alarm and sockets, with vitest's clock driving
// Date.now and the room's timers.
function fakeRoom() {
  const stored = new Map(), sockets = [], log = { puts: 0, alarm: null };
  const ctx = {
    storage: {
      get: async (k) => structuredClone(stored.get(k)),
      put: async (k, v) => { log.puts++; stored.set(k, structuredClone(v)); },
      setAlarm: async (t) => { log.alarm = t; },
      deleteAll: async () => stored.clear(),
    },
    getWebSockets: () => sockets.filter((s) => !s.closed),
  };
  const join = async (room, n) => {
    let att = null;
    const ws = { got: [], closed: false, send(m) { this.got.push(JSON.parse(m)); }, close() { this.closed = true; }, serializeAttachment: (a) => { att = a; }, deserializeAttachment: () => att };
    sockets.push(ws);
    ws.say = (msg) => room.webSocketMessage(ws, JSON.stringify(msg));
    await ws.say({ t: 'hello', id: `member-000${n}`, name: `P${n}` });
    await ws.say({ t: 'share', on: true });
    return ws;
  };
  return { ctx, stored, log, join, wake: () => new GroupRoom(ctx, {}) };
}
const states = (ws) => ws.got.filter((m) => m.t === 'state');

describe('group room: saving and sending positions (#318)', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_000_000); });
  afterEach(() => { vi.useRealTimers(); });

  it('positions are stored at most once a minute; everything else at once', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1);
    const before = f.log.puts;
    for (let i = 0; i < 30; i++) { await vi.advanceTimersByTimeAsync(4000); await a.say({ t: 'pos', lat: 44 + i / 1000, lon: -72 }); }
    expect(f.log.puts - before).toBeLessThanOrEqual(3);                            // two minutes of positions
    expect(room.room.members['member-0001'].pos.lat).toBeCloseTo(44.029);          // memory has the newest
    await vi.advanceTimersByTimeAsync(SAVE_MS);                                    // no more messages: the timer stores it
    expect(f.stored.get('room').members['member-0001'].pos.lat).toBeCloseTo(44.029);
    const n = f.log.puts;
    await a.say({ t: 'meet', point: { lat: 44, lon: -72, name: 'Lodge' } });
    expect(f.log.puts).toBe(n + 1);
    expect(f.stored.get('room').meet.name).toBe('Lodge');
  });

  it('a restarted room has lost at most a minute of positions', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1);
    await a.say({ t: 'pos', lat: 44, lon: -72 });
    await vi.advanceTimersByTimeAsync(SAVE_MS);                                    // stored by now
    const stored = Date.now();
    await vi.advanceTimersByTimeAsync(SAVE_MS - 1000);
    await a.say({ t: 'pos', lat: 45, lon: -72 });                                  // waiting to be stored when the room restarts
    const pos = (await f.wake().load()).members['member-0001'].pos;
    expect(pos.lat).toBe(44);
    expect(Date.now() - stored).toBeLessThan(SAVE_MS);                             // what was lost is under a minute old
  });

  it('phones are sent the group at most once a second, with the newest of everything', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1), b = await f.join(room, 2);
    await vi.advanceTimersByTimeAsync(2 * SEND_MS);
    const before = states(b).length;
    for (let i = 0; i < 10; i++) { await vi.advanceTimersByTimeAsync(50); await a.say({ t: 'pos', lat: 44 + i, lon: -72 }); }
    expect(states(b).length - before).toBe(1);
    await vi.advanceTimersByTimeAsync(SEND_MS);
    expect(states(b).length - before).toBe(2);
    expect(states(b).at(-1).members.find((m) => m.id === 'member-0001').pos.lat).toBe(53);
    await vi.advanceTimersByTimeAsync(10 * SEND_MS);
    expect(states(b).length - before).toBe(2);                                     // nothing new, nothing sent
  });

  it('a closed group is not stored again by a save that was waiting', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1);
    await a.say({ t: 'pos', lat: 44, lon: -72 });
    await vi.advanceTimersByTimeAsync(1000);
    await a.say({ t: 'pos', lat: 45, lon: -72 });
    await a.say({ t: 'close' });
    await vi.advanceTimersByTimeAsync(2 * SAVE_MS);
    expect(f.stored.size).toBe(0);
    expect(a.got.at(-1)).toEqual({ t: 'closed' });
  });

  it('the group is wiped 12 hours after its last real activity, counted from positions not yet stored too', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1);
    await a.say({ t: 'pos', lat: 44, lon: -72 });
    const firstAlarm = f.log.alarm;
    await vi.advanceTimersByTimeAsync(30_000);
    await a.say({ t: 'pos', lat: 45, lon: -72 });                                  // in memory only for now
    const last = Date.now();
    await vi.advanceTimersByTimeAsync(SAVE_MS);
    expect(f.log.alarm).toBe(last + IDLE_MS);
    vi.setSystemTime(firstAlarm);                                                  // an alarm from the earlier save fires early
    await room.alarm();
    expect(f.stored.has('room')).toBe(true);
    expect(f.log.alarm).toBe(last + IDLE_MS);
    vi.setSystemTime(last + IDLE_MS);
    await room.alarm();
    expect(f.stored.size).toBe(0);
    expect(a.closed).toBe(true);
  });
});
