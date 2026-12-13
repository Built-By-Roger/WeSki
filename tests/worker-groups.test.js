// Group-code lookups and connections are limited per network (#223). The Worker's real fetch handler, a real ResortLog
// store on SQLite for the counts, and a stand-in group room.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { GROUP_MISSES_PER_HOUR, SAVE_MS, SEND_MS, IDLE_MS, HELLO_MS, MAX_SOCKETS, REPORTS_PER_DAY, HELD_MAX, HELD_LISTED, MSG_PER_WINDOW, MSG_WINDOW_MS, PINGS_KEEP_MS, PASS_CHECK_MS, OLD_GROUP_PASS_MS, EMPTY_MS, AWAY_MS, OPENING_MS } from '../worker/room.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// worker/static/manifest.js is written by the build (tools/embed.mjs) and is not in git; the Worker only needs it
// for static files, which these tests do not ask for. The raw id is what the import resolves to when the file is missing.
vi.mock('./static/manifest.js', () => ({ FILES: {} }));

const { default: worker, GroupRoom } = await import('../worker/index.js');
const { ALPHABET, applyMessage } = await import('../worker/room.js');
const { GroupClient } = await import('../src/group.js');
const { weatherResponse } = await import('../worker/capture.js');
const { elevationResponse } = await import('../worker/elevation.js');
const { sha256 } = await import('../worker/accounts.js');
const { Accounts, ResortLog, GROUP_MISSES_ALL_PER_HOUR, GROUP_MISSES_BEFORE_ALL, NET_PER_HOUR, GROUPS_PER_ACCOUNT, GROUPS_PER_DAY } = await import('../worker/stores.js');

function fakeSql() {
  // node:sqlite through require: Vite would strip the node: prefix of an import
  const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');
  const db = new DatabaseSync(':memory:');
  return { exec: (q, ...a) => (a.length || !q.includes(';') ? db.prepare(q).all(...a) : (db.exec(q), [])) };
}
/** A store as the Worker reaches it: every answer is a promise. */
const remote = (store) => new Proxy(store, { get: (o, k) => async (...a) => o[k](...a) });
function fakeEnv(groups = { ABCDEF: { code: 'ABCDEF', resort: 'stowe', members: 2 } }) {
  const store = new Accounts({ storage: { sql: fakeSql() } }, {});
  const gate = new ResortLog({ storage: { sql: fakeSql(), getAlarm: async () => null, setAlarm: async () => {} } }, {});
  const logs = [];
  return {
    logs,
    IP_SALT: 'test',
    ACCOUNTS: { idFromName: () => 'main', get: () => remote(store) },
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
      list: async ({ prefix, limit = Infinity }) => new Map([...stored].filter(([k]) => k.startsWith(prefix)).slice(0, limit).map(([k, v]) => [k, structuredClone(v)])),
      delete: async (keys) => { for (const k of [].concat(keys)) stored.delete(k); },
    },
    getWebSockets: () => sockets.filter((s) => !s.closed),
  };
  const connect = (room) => {
    let att = null;
    const ws = { got: [], closed: false, send(m) { this.got.push(JSON.parse(m)); }, close(code) { this.closed = true; this.code = code; }, serializeAttachment: (a) => { att = a; }, deserializeAttachment: () => att };
    sockets.push(ws);
    ws.say = (msg) => room.webSocketMessage(ws, JSON.stringify(msg));
    return ws;
  };
  const join = async (room, n) => {
    const ws = connect(room);
    await ws.say({ t: 'hello', id: `member-000${n}`, name: `P${n}` });
    await ws.say({ t: 'share', on: true });
    return ws;
  };
  ctx.waitUntil = () => {};
  const env = { RESEND_API_KEY: 'test', MAIL_FROM: 'test@app.test' };
  return { ctx, stored, log, join, connect, wake: (e = {}) => new GroupRoom(ctx, e === true ? env : e) };
}
const states = (ws) => ws.got.filter((m) => m.t === 'state');

describe('group room: saving and sending positions (#318)', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_000_000); });
  afterEach(() => { vi.useRealTimers(); });

  it('a sharing choice the group already has is neither stored nor sent around again', async () => {
    const r = fakeRoom(), room = r.wake();
    await room.create('ABCDEF');
    const ws = await r.join(room, 1);
    await vi.advanceTimersByTimeAsync(2000);
    const puts = r.log.puts, got = states(ws).length;
    await ws.say({ t: 'share', on: true });
    await vi.advanceTimersByTimeAsync(2000);
    expect([r.log.puts, states(ws).length]).toEqual([puts, got]);
    await ws.say({ t: 'share', on: false });
    await vi.advanceTimersByTimeAsync(2000);
    expect([r.log.puts, states(ws).length]).toEqual([puts + 1, got + 1]);
  });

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

describe('group room: connections and member keys', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_000_000); });
  afterEach(() => { vi.useRealTimers(); });

  it('a connection that has not joined is sent nothing and is closed after HELLO_MS', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const quiet = f.connect(room);
    room.admit(quiet);
    const a = await f.join(room, 1);
    await a.say({ t: 'pos', lat: 44, lon: -72 });
    await vi.advanceTimersByTimeAsync(2 * SEND_MS);
    expect(states(a).length).toBeGreaterThan(0);
    expect(quiet.got).toEqual([]);
    expect(quiet.closed).toBe(false);
    await vi.advanceTimersByTimeAsync(HELLO_MS);
    expect(quiet.code).toBe(4008);
    expect(a.closed).toBe(false);
  });

  it('a full room closes the oldest connection that has not joined, never a member', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = f.connect(room);
    room.admit(a);
    await a.say({ t: 'hello', id: 'member-0001', name: 'Ann' });
    const quiet = [];
    for (let i = 0; i < MAX_SOCKETS - 1; i++) { await vi.advanceTimersByTimeAsync(10); const ws = f.connect(room); room.admit(ws); quiet.push(ws); }
    expect(quiet.every((ws) => !ws.closed)).toBe(true);
    const late = f.connect(room);
    room.admit(late);
    expect(quiet[0].code).toBe(4009);
    expect(late.closed).toBe(false);
    expect(a.closed).toBe(false);
  });

  it('the joining phone alone is sent its member key, and a wrong key joins as someone else', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = f.connect(room), b = f.connect(room);
    await a.say({ t: 'hello', id: 'member-0001', name: 'Ann', key: '' });
    const joined = a.got.find((m) => m.t === 'joined');
    expect(joined).toMatchObject({ id: 'member-0001', key: expect.stringMatching(/^[0-9a-f]{32}$/) });
    await b.say({ t: 'hello', id: 'member-0001', name: 'Eve', key: 'guess' });
    const other = b.got.find((m) => m.t === 'joined');
    expect(other.id).not.toBe('member-0001');
    await vi.advanceTimersByTimeAsync(2 * SEND_MS);
    expect(JSON.stringify(b.got)).not.toContain(joined.key);
    expect(room.room.members['member-0001'].name).toBe('Ann');
    await b.say({ t: 'close' });
    expect(f.stored.has('room')).toBe(true);
  });

  it('a phone that comes back without sending a key is told to update, disconnected and shown nothing', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1), old = f.connect(room);
    await old.say({ t: 'hello', id: 'member-0001', name: 'Ann' });
    await a.say({ t: 'pos', lat: 44, lon: -72 });
    await vi.advanceTimersByTimeAsync(2 * SEND_MS);
    expect(old.got).toEqual([{ t: 'error', code: 'bad_id', message: 'Update the app to come back to this group.' }]);
    expect(old.closed).toBe(true);
    expect(room.room.members['member-0001'].name).toBe('P1');
  });
});

describe('the app open in two windows, one of them on a slow connection (#445)', () => {
  let f, room, friend, choice, wire;
  const ME = 'member-0001';
  beforeEach(async () => {
    vi.useFakeTimers(); vi.setSystemTime(1_000_000);
    const kept = new Map(), page = { addEventListener() {}, removeEventListener() {} };
    vi.stubGlobal('localStorage', { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v), removeItem: (k) => kept.delete(k) });
    vi.stubGlobal('document', page);
    vi.stubGlobal('window', page);
    vi.stubGlobal('location', { protocol: 'https:', host: 'app.test' });
    f = fakeRoom(); room = f.wake();
    await room.create('ABCDEF');
    friend = await f.join(room, 2);
    wire = 10;
    vi.stubGlobal('WebSocket', class {
      constructor() {
        const ws = f.connect(room), ms = wire;
        let due = 0;
        const later = (fn) => { due = Math.max(Date.now() + ms, due + 5); setTimeout(fn, due - Date.now()); };   // in order, 5 ms apart
        this.readyState = 0;
        ws.send = (m) => this.onmessage({ data: m });
        this.close = () => { this.readyState = 3; later(() => { ws.closed = true; }); };
        ws.close = () => { ws.closed = true; if (this.readyState === 1) { this.readyState = 3; this.onclose(); } };
        this.send = (m) => later(() => { if (!ws.closed) room.webSocketMessage(ws, m); });
        setTimeout(() => { this.readyState = 1; this.onopen(); });
      }
    });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  const wait = (ms) => vi.advanceTimersByTimeAsync(ms);
  const me = () => room.room.members[ME];
  /** A window of the app whose messages take `ms` to reach the group. */
  const open = async (ms, sharing = choice) => {
    wire = ms;
    const seen = { errors: [], ended: [], sharing: [] };
    const g = new GroupClient('ABCDEF', { id: ME, name: 'Ann' }, {
      saved: () => choice, error: (m) => seen.errors.push(m), ended: (r) => seen.ended.push(r), sharing: (on) => seen.sharing.push(on),
    });
    g.sharing = sharing;
    await wait(2 * ms + 100);
    return Object.assign(g, { seen });
  };
  const save = (v, other) => { choice = v; other._saved({ key: 'weski:group' }); };
  /** Left in one window and back in it, just before the other window's "leave" arrives. */
  const lateLeave = async (back) => {
    choice = true;
    const a = await open(10), b = await open(3000);
    expect(me().sharing).toBe(true);
    a.leave(); save('left', b);
    await wait(1100);                              // b has sent its "leave"
    expect(b.seen.ended).toEqual(['left']);
    choice = back;
    const again = await open(10);
    expect(me().sharing).toBe(back);
    friend.got.length = 0;
    return again;
  };

  it('a "leave" that arrives after the person came back: their window goes in again and goes on sharing', async () => {
    const a = await lateLeave(true);
    await wait(3000 + 2 * SEND_MS);                // so the group sends its state between the new hello and the choice
    expect(me()).toBeUndefined();
    a.sendPos({ lat: 44, lon: -72 });
    await wait(2 * SEND_MS);
    expect(me()).toMatchObject({ sharing: true, pos: { lat: 44, lon: -72 } });
    expect(Object.keys(room.room.members)).toHaveLength(2);
    expect(states(friend).at(-1).members.find((m) => m.id === ME).pos.lat).toBe(44);
    expect(a.seen).toEqual({ errors: [], ended: [], sharing: [] });      // nothing on screen changed
    a.stop();
  });

  it('paused stays paused when going in again, also when the pause was made in another window a moment ago', async () => {
    for (const back of [false, true]) {
      const a = await lateLeave(back);
      await wait(3000);
      expect(me()).toBeUndefined();
      choice = false;
      a.sendPos({ lat: 44, lon: -72 });
      await wait(26000);
      expect(me()).toMatchObject({ sharing: false, pos: null });
      expect([a.sharing, a.seen.errors]).toEqual([false, []]);
      const shown = states(friend).flatMap((s) => s.members).filter((m) => m.id === ME && m.pos);
      expect(shown).toEqual([]);
      a.stop();
    }
  });

  it('left for good or removed by the creator: nothing brings the person back', async () => {
    choice = true;
    const a = await open(10), b = await open(10);
    a.leave(); save('left', b);
    await wait(50);
    b.sendPos({ lat: 44, lon: -72 });              // before b leaves too
    await wait(500);
    expect([me(), b.seen.ended]).toEqual([undefined, []]);
    await wait(30000);
    expect([me(), b.seen.ended]).toEqual([undefined, ['left']]);

    choice = true;
    const c = await open(10);
    expect(me().sharing).toBe(true);
    applyMessage(room.room, 'member-0002', { t: 'remove', id: ME }, Date.now());   // c has not been told yet
    c.sendPos({ lat: 44, lon: -72 });
    await wait(30000);
    expect(me()).toBeUndefined();
    c.stop();
  });

  it('left and back at once: the second window shows no message', async () => {
    choice = true;
    const a = await open(10), b = await open(10);
    a.leave(); save('left', b);
    await wait(500);
    save(true, b);                                 // back, but that window's hello is still on its way
    const again = await open(3000);
    expect(b.seen).toEqual({ errors: [], ended: [], sharing: [] });
    expect(me().sharing).toBe(true);
    expect(Object.keys(room.room.members)).toHaveLength(2);
    b.stop(); again.stop();
  });

  /** The window that is back, just after the late "leave" took the person out. */
  const takenOut = async () => {
    const a = await lateLeave(true);
    await wait(3000 + 2 * SEND_MS);
    expect(me()).toBeUndefined();
    friend.got.length = 0;
    return a;
  };
  const here = { lat: 44, lon: -72 };
  const shownToFriend = () => states(friend).flatMap((s) => s.members).filter((m) => m.id === ME && (m.sharing || m.pos));

  it('a pause that could not be saved stays a pause: going in again never switches sharing on', async () => {
    const a = await takenOut();
    a.setSharing(false);                           // choice, as saved, still says on
    a.sendPos(here);
    await wait(26000);
    expect(me()).toMatchObject({ sharing: false, pos: null });
    expect([a.sharing, shownToFriend()]).toEqual([false, []]);
    a.stop();
  });

  it('left for good while nothing can be saved: the other window stays out and shows the message', async () => {
    choice = true;
    const a = await open(10), b = await open(10);
    await wait(2 * SEND_MS);
    localStorage.setItem = () => { throw new Error('full'); };
    a.leave();                                     // not recorded: choice still says on
    await wait(200);
    friend.got.length = 0;
    b.sendPos(here);
    await wait(30000);
    expect([me(), shownToFriend()]).toEqual([undefined, []]);
    expect(b.seen.errors[0]).toBe('Join the group first');
    b.stop();
  });

  it('taken out by a late "leave" while nothing can be saved: it stays out, as a newer choice may be missing', async () => {
    const a = await takenOut();
    localStorage.setItem = () => { throw new Error('full'); };
    a.sendPos(here);
    await wait(2 * SEND_MS);
    expect([me(), a.seen.errors]).toEqual([undefined, ['Join the group first']]);
    a.stop();
  });

  it('left for good, but that one choice could not be saved: the other window stays out', async () => {
    choice = true;
    const a = await open(10), b = await open(10);
    await wait(2 * SEND_MS);
    a.leave();                                     // choice still says on, and the phone saves again by now
    await wait(200);
    friend.got.length = 0;
    b.sendPos(here);
    await wait(30000);
    expect([me(), shownToFriend()]).toEqual([undefined, []]);
    b.stop();
  });

  it('back in and left again in another window, which could not save that: a window that hears of it late stays out', async () => {
    choice = true;
    const a = await open(10), b = await open(10);
    a.leave(); save('left', b);
    await wait(500);
    choice = true;                                 // back in, and b has not heard of it yet
    const again = await open(10);
    again.leave();
    await wait(200);
    save(true, b);
    await wait(30000);
    expect(me()).toBeUndefined();
    b.stop();
  });

  it('a second "leave", refused because a late one had taken the person out, counts too', async () => {
    const a = await takenOut(), b = await open(10);   // b brings the person back in
    expect(me()).toBeDefined();
    applyMessage(room.room, ME, { t: 'leave', at: 1 }, Date.now());
    applyMessage(room.room, ME, { t: 'leave', at: Date.now() + 1 }, Date.now());
    applyMessage(room.room, ME, { t: 'leave', at: 2 }, Date.now());   // pressed earlier, arrives last
    a.sendPos(here); b.sendPos(here);
    await wait(20000);
    expect(me()).toBeUndefined();
    a.stop(); b.stop();
  });

  it('a block, report or meeting point that was refused is carried out after going in again', async () => {
    for (const pingFirst of [false, true]) {
      const a = await takenOut();
      if (pingFirst) a.send({ t: 'ping' });
      a.block('member-0002'); a.report('member-0002', 'tracking', 'note'); a.setMeet({ ...here, name: 'Lodge' });
      await wait(2 * SEND_MS);
      expect(room.room.blocks).toEqual({ [ME]: ['member-0002'] });
      expect(room.room.reported).toEqual({ [ME]: ['member-0002'] });
      expect(room.room.meet.byId).toBe(ME);
      expect(a.seen.errors).toEqual([]);
      a.stop(); await wait(200);
      for (const k of ['blocks', 'reported', 'meet']) delete room.room[k];
    }
  });

  it('sharing switched on just as the person was taken out: back in, sharing, and no message', async () => {
    const a = await takenOut();
    a.setSharing(true); a.sendPos(here);
    await wait(2 * SEND_MS);
    expect(me()).toMatchObject({ sharing: true, pos: here });
    expect(a.seen.errors).toEqual([]);
    a.stop();
  });
});

describe('group room: messages it must not act on (#322)', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_000_000); });
  afterEach(() => { vi.useRealTimers(); });

  /** A group with two members and nothing waiting to be stored or sent; `quiet` checks that it stayed that way. */
  const settled = async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1), b = await f.join(room, 2);
    await vi.advanceTimersByTimeAsync(MSG_WINDOW_MS);
    const puts = f.log.puts, stored = structuredClone(f.stored), seen = states(b).length;
    const quiet = async () => {
      await vi.advanceTimersByTimeAsync(2 * SEND_MS);
      expect(f.log.puts).toBe(puts);
      expect(f.stored).toEqual(stored);
      expect(states(b).length).toBe(seen);
    };
    return { f, room, a, b, quiet };
  };
  const meet = (name) => ({ t: 'meet', point: { lat: 44, lon: -72, name } });

  it('a message over 4,096 characters is dropped, and one of exactly that length is not', async () => {
    const { f, room, a, quiet } = await settled();
    const sized = (n) => { const m = { ...meet('Lodge'), pad: '' }; m.pad = 'x'.repeat(n - JSON.stringify(m).length); return JSON.stringify(m); };
    const before = a.got.length;
    await room.webSocketMessage(a, sized(4097));
    await quiet();
    expect(a.got.length).toBe(before);
    expect(a.closed).toBe(false);
    await room.webSocketMessage(a, sized(4096));
    expect(f.stored.get('room').meet.name).toBe('Lodge');
  });

  it('a message that is not JSON text is dropped without an answer, and the member stays connected', async () => {
    const { f, room, a, quiet } = await settled();
    const before = a.got.length;
    for (const raw of ['', '{', 'hello', '{"t":"close"', new TextEncoder().encode('{"t":"close"}').buffer]) await room.webSocketMessage(a, raw);
    await quiet();
    expect(a.got.length).toBe(before);
    expect(a.closed).toBe(false);
    await a.say(meet('Lodge'));
    expect(f.stored.get('room').meet.name).toBe('Lodge');
  });

  it('JSON that is not a known message is answered with an error and changes nothing', async () => {
    const { room, a, quiet } = await settled();
    const raws = ['null', '5', '"close"', '[]', '{}', '{"t":"nonsense"}'], before = a.got.length;
    for (const raw of raws) await room.webSocketMessage(a, raw);
    expect(a.got.slice(before).map((m) => [m.t, m.code])).toEqual(raws.map(() => ['error', 'bad_message']));
    expect(a.closed).toBe(false);
    await quiet();
  });

  it('messages over the budget are dropped for that connection alone, until the next window', async () => {
    const { f, room, a, b } = await settled();
    for (let i = 1; i <= MSG_PER_WINDOW; i++) await a.say(meet(`Spot ${i}`));
    expect(room.room.meet.name).toBe(`Spot ${MSG_PER_WINDOW}`);
    const puts = f.log.puts, answers = a.got.filter((m) => m.t !== 'state').length;
    await a.say(meet('One too many'));
    await room.webSocketMessage(a, '{}');                                          // not even an error is sent back
    await a.say({ t: 'close' });
    expect(f.log.puts).toBe(puts);
    expect(a.got.filter((m) => m.t !== 'state').length).toBe(answers);
    expect(f.stored.get('room').meet.name).toBe(`Spot ${MSG_PER_WINDOW}`);
    await b.say(meet('From the other phone'));                                     // everyone has their own budget
    expect(f.stored.get('room').meet.name).toBe('From the other phone');
    await vi.advanceTimersByTimeAsync(MSG_WINDOW_MS);
    await a.say(meet('Next window'));
    expect(f.stored.get('room').meet.name).toBe('Next window');
  });

  it('broken and oversized messages use up the budget too', async () => {
    const { f, room, a } = await settled();
    for (let i = 0; i < MSG_PER_WINDOW; i++) await room.webSocketMessage(a, i % 2 ? '{' : 'x'.repeat(5000));
    await a.say(meet('Lodge'));
    expect(f.stored.get('room').meet).toBe(null);
  });
});

describe('group room: member reports past the daily email limit', () => {
  const DAY = 86400000;
  let sent, fail;
  beforeEach(() => {
    vi.useFakeTimers(); vi.setSystemTime(DAY - 60 * 60 * 1000);
    sent = []; fail = false;
    vi.stubGlobal('fetch', async (url, init) => { if (fail) return new Response('{}', { status: 500 }); sent.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }); });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  const fill = async (f, room, n) => {
    const owner = await f.join(room, 0);
    for (let i = 1; i <= n; i++) {
      const ws = f.connect(room);
      await ws.say({ t: 'hello', id: `reporter-${String(i).padStart(3, '0')}`, name: `R${i}` });
      await ws.say({ t: 'report', id: 'member-0000', why: 'other', note: `note ${i}` });
      await ws.say({ t: 'leave' });
    }
    return owner;
  };
  const held = (f) => [...f.stored.keys()].filter((k) => k.startsWith('held:'));

  it('every report is kept, one notice goes out at the limit, and the rest go in one email the next day', async () => {
    const f = fakeRoom(), room = f.wake(true);
    await room.create('ABCDEF');
    const owner = await fill(f, room, REPORTS_PER_DAY + 2);
    expect(owner.got.length).toBeGreaterThan(0);
    expect(held(f)).toHaveLength(2);
    expect(sent.filter((m) => /daily limit reached/.test(m.subject))).toHaveLength(1);
    expect(sent.filter((m) => /^Group member report: /.test(m.subject))).toHaveLength(REPORTS_PER_DAY);
    expect(f.log.alarm).toBe(DAY);
    vi.setSystemTime(DAY);
    await room.alarm();
    expect(sent.at(-1).subject).toContain('2 kept');
    expect(sent.at(-1).text).toContain(`note ${REPORTS_PER_DAY + 2}`);
    expect(held(f)).toHaveLength(0);
    expect(room.room.heldDue).toBe(null);
    expect(f.log.alarm).toBe(room.room.touched + IDLE_MS);
  });

  it('kept reports stay until an email about them has been sent', async () => {
    const f = fakeRoom(), room = f.wake(true);
    await room.create('ABCDEF');
    await fill(f, room, REPORTS_PER_DAY + 1);
    fail = true;
    vi.setSystemTime(DAY);
    await room.alarm();
    expect(held(f)).toHaveLength(1);
    expect(f.log.alarm).toBe(DAY + 60 * 60 * 1000);
    fail = false;
    vi.setSystemTime(DAY + 60 * 60 * 1000);
    await room.alarm();
    expect(held(f)).toHaveLength(0);
    expect(sent.at(-1).subject).toContain('1 kept');
  });

  it('a group that ends sends its kept reports first; beyond the cap only a count is kept, and the email lists a set number', async () => {
    const f = fakeRoom(), room = f.wake(true);
    await room.create('ABCDEF');
    for (let i = 0; i < HELD_MAX; i++) f.stored.set(`held:${i}`, { code: 'ABCDEF', at: 1, why: 'other', note: '', target: { id: 't', name: 'T' }, by: { id: `b${i}`, name: 'B' } });
    const owner = await fill(f, room, REPORTS_PER_DAY + 1);
    expect(held(f)).toHaveLength(HELD_MAX);
    expect(room.room.heldExtra).toBe(1);
    await owner.say({ t: 'close' });
    const last = sent.at(-1);
    expect(last.subject).toContain(`${HELD_MAX + 1} kept`);
    expect(last.text).toContain(`And ${HELD_MAX + 1 - HELD_LISTED} more.`);
    expect(last.text.split('----')).toHaveLength(HELD_LISTED + 2);
    expect(f.stored.size).toBe(0);
  });

  it('a group that ends while the email of its kept reports fails keeps them and tries again', async () => {
    const f = fakeRoom(), room = f.wake(true);
    await room.create('ABCDEF');
    const owner = await fill(f, room, REPORTS_PER_DAY + 1);
    fail = true;
    await owner.say({ t: 'close' });
    expect(f.stored.has('room')).toBe(false);
    expect(held(f)).toHaveLength(1);
    expect(f.log.alarm).toBe(Date.now() + 60 * 60 * 1000);
    fail = false;
    vi.setSystemTime(f.log.alarm);
    await f.wake(true).alarm();
    expect(sent.at(-1).subject).toContain('1 kept');
    expect(f.stored.size).toBe(0);
  });
});

const HOUR = 3600e3, DAY = 24 * HOUR;

describe('group room: how long pings keep a group', () => {
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(1_000_000); });
  afterEach(() => { vi.useRealTimers(); });

  /** A group whose room sleeps between messages, so only what was stored counts. `until` runs the clock in 10 minute
   *  steps, calls each(ws) at every step and fires the room's alarm when due; it returns false once the group is gone. */
  const sleepy = async () => {
    const f = fakeRoom();
    await f.wake().create('ABCDEF');
    const ws = f.connect(null);
    ws.say = (msg) => f.wake().webSocketMessage(ws, JSON.stringify(msg));
    await ws.say({ t: 'hello', id: 'member-0001', name: 'Ann' });
    const until = async (end, each) => {
      while (Date.now() < end) {
        vi.setSystemTime(Date.now() + 600e3);
        if (Date.now() >= f.log.alarm) await f.wake().alarm();
        if (!f.stored.has('room')) return false;
        await each(ws);
      }
      return true;
    };
    return { f, ws, until, start: Date.now() };
  };
  const ping = (ws) => ws.say({ t: 'ping' });
  const reconnect = async (ws) => { ws.serializeAttachment(null); await ws.say({ t: 'hello', id: 'member-0001', name: 'Ann', key: ws.got.find((m) => m.t === 'joined').key }); await ping(ws); };

  it('a group where phones only ping lasts through the day and then ends, also when they reconnect', async () => {
    for (const each of [ping, reconnect]) {
      const { until, start, ws } = await sleepy();
      expect(await until(start + PINGS_KEEP_MS + IDLE_MS - 2 * HOUR, each)).toBe(true);
      expect(await until(start + PINGS_KEEP_MS + IDLE_MS + HOUR, each)).toBe(false);
      expect(ws.got.at(-1)).toEqual({ t: 'closed' });
    }
  });

  it('a phone that has pinged all along and reconnects late does not count as one coming back', async () => {
    const { until, start, ws } = await sleepy();
    await until(start + PINGS_KEEP_MS + 6 * HOUR, ping);
    await reconnect(ws);
    expect(await until(start + PINGS_KEEP_MS + IDLE_MS + HOUR, ping)).toBe(false);
  });

  it('a week of skiing keeps the group: positions by day, phones off at night', async () => {
    const { until, start, ws } = await sleepy();
    await ws.say({ t: 'share', on: true });
    let n = 0;
    const day = async (w) => { if ((Date.now() - start) % DAY < 14 * HOUR) await w.say({ t: 'pos', lat: 44 + n++ / 1e4, lon: -72 }); };
    expect(await until(start + 7 * DAY, day)).toBe(true);
  });

  it('a week without sharing positions keeps the group when phones come back each morning', async () => {
    const { until, start } = await sleepy();
    let off = false;
    const day = async (w) => {
      if ((Date.now() - start) % DAY >= 14 * HOUR) { off = true; return; }
      await (off ? reconnect(w) : ping(w));
      off = false;
    };
    expect(await until(start + 7 * DAY, day)).toBe(true);
  });

  it('a meeting point starts the time again', async () => {
    const { until, start, ws } = await sleepy();
    await until(start + 20 * HOUR, ping);
    await ws.say({ t: 'meet', point: { lat: 44, lon: -72, name: 'Lodge' } });
    expect(await until(start + 20 * HOUR + PINGS_KEEP_MS + IDLE_MS - 2 * HOUR, ping)).toBe(true);
  });
});

describe('groups and their creator\'s pass', () => {
  const START = 1_700_000_000_000;
  beforeEach(() => { vi.useFakeTimers(); vi.setSystemTime(START); });
  afterEach(() => { vi.useRealTimers(); });

  /** The Worker with real Accounts, limits and group rooms. */
  const world = async (accountEnv = {}) => {
    const env = fakeEnv(), rooms = new Map();
    const store = new Accounts({ storage: { sql: fakeSql() } }, accountEnv);
    env.PAYWALL = 'on';
    env.ACCOUNTS = { idFromName: () => 'main', get: () => remote(store) };
    env.ASSETS = { fetch: async () => new Response('{"graph":1}') };
    const at = (code) => {
      if (!rooms.has(code)) { const f = fakeRoom(); rooms.set(code, { f, room: f.wake(env) }); }
      return rooms.get(code);
    };
    env.GROUPS = { idFromName: (c) => c, get: (c) => at(c).room };
    const { session, account } = await store.openSession('ski@example.com', 'iPhone');
    let paid = 0;
    const pay = (ends) => store.applyPurchase(`evt${++paid}`, { id: `p${paid}`, account, plan: 'season', status: 'active', starts: Date.now(), ends, sub: null });
    let ip = 0;
    const create = (cookie = `sw_session=${session}`, from = `10.0.0.${++ip}`) =>
      worker.fetch(new Request('https://app.test/api/groups', { method: 'POST', headers: { cookie, 'cf-connecting-ip': from } }), env, { waitUntil() {} });
    /** Create a group that a friend with no account joins: its code and the friend's connection. */
    const group = async () => {
      const res = await create();
      expect(res.status).toBe(200);
      const { code } = await res.json(), { f, room } = at(code), ws = f.connect(room);
      await ws.say({ t: 'hello', id: 'member-0001', name: 'Ann', resort: 'stowe' });
      return { code, ws, f, room };
    };
    const directions = async (code) => (await call(env, '/data/stowe/graph.json', '1.1.1.1', { 'x-group': code, 'x-member': 'member-0001' })).status;
    const listed = () => store.rows('SELECT code FROM made_groups').map((r) => r.code);
    return { env, store, session, account, pay, create, group, directions, listed, at };
  };

  it('members have directions while the creator\'s pass lasts; the group itself goes on after it', async () => {
    const w = await world();
    w.pay(START + 6 * HOUR);
    const { code, ws, room } = await w.group();
    vi.setSystemTime(START + 6 * HOUR - 1);
    expect(await w.directions(code)).toBe(200);
    vi.setSystemTime(START + 6 * HOUR);
    expect(await w.directions(code)).toBe(402);
    await ws.say({ t: 'share', on: true });
    await ws.say({ t: 'pos', lat: 44, lon: -72 });
    await ws.say({ t: 'meet', point: { lat: 44, lon: -72, name: 'Lodge' } });
    expect(room.room.members['member-0001'].pos.lat).toBe(44);
    expect(room.room.meet.name).toBe('Lodge');
    w.pay(START + 30 * DAY);                                                       // renewed: directions come back
    expect(await w.directions(code)).toBe(200);
  });

  it('a pass renewed before it ends never interrupts the group, and a free day counts as a pass', async () => {
    const w = await world();
    expect(await w.store.startTrial(w.session, 'net')).toEqual({ ok: true });
    const { code } = await w.group();
    vi.setSystemTime(START + 20 * HOUR);
    w.pay(START + 5 * DAY);
    for (const t of [23, 25, 60, 119]) { vi.setSystemTime(START + t * HOUR); expect(await w.directions(code), `${t} h`).toBe(200); }
    vi.setSystemTime(START + 5 * DAY);
    expect(await w.directions(code)).toBe(402);
  });

  it('an owner account has no end; a group of a deleted account keeps directions for at most a day', async () => {
    const w = await world({ COMP_EMAILS: 'ski@example.com' });
    const { code } = await w.group();
    vi.setSystemTime(START + 30 * DAY);
    expect(await w.directions(code)).toBe(200);
    expect(w.listed()).toEqual([code]);
    await w.store.deleteAccount(w.session);
    expect(w.listed()).toEqual([]);
    vi.setSystemTime(START + 30 * DAY + PASS_CHECK_MS);
    expect(await w.directions(code)).toBe(402);
  });

  it('a group with no record of its creator\'s pass has directions for a week, also when its room slept in between', async () => {
    const w = await world(), { f, room } = w.at('ABCDEF');
    await room.create('ABCDEF');
    const ws = f.connect(room);
    await ws.say({ t: 'hello', id: 'member-0001', name: 'Ann', resort: 'stowe' });
    expect(await w.directions('ABCDEF')).toBe(200);
    const again = () => f.wake(w.env).isMember('member-0001', 'stowe');             // a room that just woke up
    vi.setSystemTime(START + OLD_GROUP_PASS_MS - 1);
    expect(await again()).toBe(true);
    vi.setSystemTime(START + OLD_GROUP_PASS_MS);
    expect(await again()).toBe(false);
    expect(await w.directions('ABCDEF')).toBe(402);
  });

  it('a group made while everything is free is not bound to its creator\'s pass', async () => {
    const w = await world();
    w.env.PAYWALL = 'off';
    const { code } = await w.group();
    w.env.PAYWALL = 'on';
    expect(await w.directions(code)).toBe(200);
  });

  it('a group that closes while its creator\'s pass is being checked gives no directions', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const { code, ws, f, room } = await w.group(), pass = w.store.groupPass;
    vi.setSystemTime(START + PASS_CHECK_MS);
    w.store.groupPass = async (c) => { const until = pass.call(w.store, c); await ws.say({ t: 'close' }); return until; };
    expect(await room.isMember('member-0001', 'stowe')).toBe(false);
    expect(f.stored.has('room')).toBe(false);
    expect(await w.directions(code)).toBe(402);
  });

  it('only a member\'s own number gets directions', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const { room } = await w.group();
    for (const id of ['constructor', 'hasOwnProperty', 'member-0002']) expect(await room.isMember(id, 'stowe'), id).toBe(false);
    expect(await room.isMember('member-0001', 'stowe')).toBe(true);
  });

  it('groups asked for at the same moment share the three places, and those made keep their directions', async () => {
    const w = await world(), get = w.env.GROUPS.get;
    w.pay(START + 30 * DAY);
    let open, refused = 0;
    const gate = new Promise((r) => { open = r; });
    w.env.GROUPS.get = (c) => { const room = get(c); return { over: (at) => room.over(at), create: async (...a) => { await gate; return room.create(...a); } }; };
    const asked = Array.from({ length: 12 }, () => w.create().then((res) => { if (res.status === 409) refused++; return res; }));
    await vi.waitFor(() => expect(refused).toBe(12 - GROUPS_PER_ACCOUNT));
    open();
    const made = await Promise.all((await Promise.all(asked)).filter((r) => r.status === 200).map(async (r) => (await r.json()).code));
    w.env.GROUPS.get = get;
    expect(made).toHaveLength(GROUPS_PER_ACCOUNT);
    expect(w.listed().sort()).toEqual([...made].sort());
    for (const code of made) await w.at(code).f.connect(w.at(code).room).say({ t: 'hello', id: 'member-0001', name: 'Ann', resort: 'stowe' });
    vi.setSystemTime(START + PASS_CHECK_MS + HOUR);
    for (const code of made) expect(await w.directions(code)).toBe(200);
  });

  it('a place whose room was never made is given back after a minute', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) await w.store.groupStart(w.session, `AAAAA${i}`);
    vi.setSystemTime(START + OPENING_MS - 1);
    expect((await w.create()).status).toBe(409);
    vi.setSystemTime(START + OPENING_MS);
    expect((await w.create()).status).toBe(200);
  });

  it('a code in another account\'s list is not given out, and an ended group only clears its own entry', async () => {
    const w = await world(), other = await w.store.openSession('two@example.com', 'iPhone');
    const { at } = await w.store.groupStart(w.session, 'ABCDEF');
    expect(await w.store.groupStart(other.session, 'ABCDEF')).toEqual({ taken: true });
    w.store.groupEnded('ABCDEF', at - 1);
    expect(w.listed()).toEqual(['ABCDEF']);
    w.store.groupEnded('ABCDEF', at);
    expect(w.listed()).toEqual([]);
  });

  it('when the accounts cannot be told that a group ended, the room tells them an hour later', async () => {
    const w = await world(), log = vi.spyOn(console, 'error').mockImplementation(() => {});
    w.pay(START + 30 * DAY);
    const { code, ws, f } = await w.group(), ended = w.store.groupEnded;
    w.store.groupEnded = () => { throw new Error('restarting'); };
    try { await ws.say({ t: 'close' }); } finally { log.mockRestore(); }
    w.store.groupEnded = ended;
    expect(w.listed()).toEqual([code]);
    expect(f.stored.has('room')).toBe(false);
    expect(f.log.alarm).toBe(START + HOUR);
    vi.setSystemTime(START + HOUR);
    await f.wake(w.env).alarm();
    expect(w.listed()).toEqual([]);
    expect(f.stored.size).toBe(0);
  });

  it('an account has at most three groups going; closing one makes room', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const mine = [];
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) mine.push(await w.group());
    vi.setSystemTime(START + EMPTY_MS);
    const refused = await w.create();
    expect(refused.status).toBe(409);
    expect((await refused.json()).error).toBe('too_many_groups');
    for (const g of mine) expect(g.f.stored.has('room')).toBe(true);
    await mine[0].ws.say({ t: 'close' });
    await vi.advanceTimersByTimeAsync(0);
    expect(w.listed()).not.toContain(mine[0].code);
    expect((await w.create()).status).toBe(200);
    expect((await w.create()).status).toBe(409);
  });

  it('a group that ran out gives its place back, also when its message to the accounts was lost', async () => {
    const w = await world(), log = vi.spyOn(console, 'error').mockImplementation(() => {});
    w.pay(START + 30 * DAY);
    const mine = [];
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) mine.push(await w.group());
    const ended = w.store.groupEnded;
    w.store.groupEnded = async () => { throw new Error('restarting'); };
    vi.setSystemTime(START + IDLE_MS);
    try { for (const g of mine) await g.room.alarm(); await vi.advanceTimersByTimeAsync(0); } finally { log.mockRestore(); }
    w.store.groupEnded = ended;
    expect(w.listed()).toHaveLength(GROUPS_PER_ACCOUNT);
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) expect((await w.create()).status).toBe(200);
    for (const g of mine) expect(w.listed()).not.toContain(g.code);
  });

  it('a new group ends only the oldest of the groups nobody is in', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const mine = [];
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) { vi.setSystemTime(START + i * 1000); mine.push(await w.group()); }
    const kept = () => mine.map((g) => g.f.stored.has('room'));
    vi.setSystemTime(START + AWAY_MS + HOUR);
    await mine[0].ws.say({ t: 'ping' });                                           // the oldest has someone in it
    expect((await w.create()).status).toBe(200);
    expect(kept()).toEqual([true, false, true]);
    expect(w.listed()).toHaveLength(GROUPS_PER_ACCOUNT);
    expect((await w.create()).status).toBe(200);
    expect(kept()).toEqual([true, false, false]);
  });

  it('a group everyone left ends when its creator needs the place; one with people in it does not', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const mine = [];
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) mine.push(await w.group());
    await mine[1].ws.say({ t: 'leave' });
    expect((await w.create()).status).toBe(409);                                   // they may be on their way back
    vi.setSystemTime(START + EMPTY_MS);
    expect((await w.create()).status).toBe(200);
    expect(mine.map((g) => g.f.stored.has('room'))).toEqual([true, false, true]);
  });

  it('a group whose members have all been away for three hours makes room too', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const mine = [];
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) mine.push(await w.group());
    vi.setSystemTime(START + AWAY_MS - 1);
    for (const i of [0, 2]) await mine[i].ws.say({ t: 'ping' });
    expect((await w.create()).status).toBe(409);
    vi.setSystemTime(START + AWAY_MS);
    expect((await w.create()).status).toBe(200);
    expect(mine.map((g) => g.f.stored.has('room'))).toEqual([true, false, true]);
  });

  it('a code that turns out to be in use takes no place', async () => {
    const w = await world(), get = w.env.GROUPS.get;
    w.pay(START + 30 * DAY);
    w.env.GROUPS.get = () => ({ create: async () => false });
    expect((await w.create()).status).toBe(503);
    expect(w.listed()).toEqual([]);
    w.env.GROUPS.get = get;
    expect((await w.create()).status).toBe(200);
  });

  it('new groups are limited per account and day, and per network and hour', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    for (let i = 0; i < GROUPS_PER_DAY; i++) { const g = await w.group(); await g.ws.say({ t: 'close' }); await vi.advanceTimersByTimeAsync(0); }
    expect((await w.create()).status).toBe(429);
    vi.setSystemTime(START + DAY + 1000);
    expect((await w.create()).status).toBe(200);
    w.env.PAYWALL = 'off';
    for (let i = 0; i < NET_PER_HOUR.groups; i++) expect((await w.create('', '9.9.9.9')).status).toBe(200);
    expect((await w.create('', '9.9.9.9')).status).toBe(429);
    expect((await w.create('', '8.8.8.8')).status).toBe(200);
  });
});
