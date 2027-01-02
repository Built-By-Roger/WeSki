// Group-code lookups and connections are limited per network (#223). The Worker's real fetch handler, a real ResortLog
// store on SQLite for the counts, and a stand-in group room.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRequire } from 'node:module';
import { GROUP_MISSES_PER_HOUR, SAVE_MS, SEND_MS, IDLE_MS, HELLO_MS, MAX_SOCKETS, REPORTS_PER_DAY, HELD_MAX, HELD_LISTED, MSG_PER_WINDOW, MSG_WINDOW_MS, PINGS_KEEP_MS, PASS_CHECK_MS, OLD_GROUP_PASS_MS, EMPTY_MS, AWAY_MS, OPENING_MS, MAX_MEMBERS } from '../worker/room.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
// worker/static/manifest.js is written by the build (tools/embed.mjs) and is not in git; the Worker only needs it
// for static files, which these tests do not ask for. The raw id is what the import resolves to when the file is missing.
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it

const { default: worker, GroupRoom } = await import('../worker/index.js');
const { ALPHABET, applyMessage, newRoom, publicState } = await import('../worker/room.js');
const { GroupClient, TELL_MS } = await import('../src/group.js');
const { weatherResponse } = await import('../worker/capture.js');
const { elevationResponse } = await import('../worker/elevation.js');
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
  it('still starts, and sends no network key to the account store', async () => {
    const started = [];
    const env = { ...fakeEnv(), IP_SALT: undefined, ACCOUNTS: { idFromName: () => 'main', get: () => ({ addUsage: async () => {}, startTrial: async (...args) => { started.push(args); return { ok: true }; } }) } };
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      const res = await worker.fetch(new Request('https://app.test/api/trial', { method: 'POST', headers: { 'cf-connecting-ip': '1.2.3.4' } }), env, { waitUntil() {} });
      expect(res.status).toBe(200);
      expect(started).toHaveLength(1);
      expect(started[0]).toHaveLength(1);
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
    await vi.advanceTimersByTimeAsync(SAVE_MS);
    await a.say({ t: 'ping' });                                                    // no more positions: the next ping stores it
    expect(f.stored.get('room').members['member-0001'].pos.lat).toBeCloseTo(44.029);
    const n = f.log.puts;
    await a.say({ t: 'meet', point: { lat: 44, lon: -72, name: 'Lodge' } });
    expect(f.log.puts).toBe(n + 1);
    expect(f.stored.get('room').meet.name).toBe('Lodge');
  });

  it('nothing keeps the room awake between messages, and sleep loses no position', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1), b = await f.join(room, 2);
    await a.say({ t: 'pos', lat: 44, lon: -72 });
    await vi.advanceTimersByTimeAsync(5000);
    await a.say({ t: 'pos', lat: 45, lon: -72 });                                  // not stored yet
    await vi.advanceTimersByTimeAsync(SEND_MS);
    expect(vi.getTimerCount()).toBe(0);                                            // a pending timer is billed until it ends
    const at = Date.now();
    await vi.advanceTimersByTimeAsync(12000);
    const woken = f.wake();                                                        // asleep, and woken by the other phone
    await woken.webSocketMessage(b, JSON.stringify({ t: 'pos', lat: 46, lon: -72 }));
    const seen = states(b).at(-1).members.find((m) => m.id === 'member-0001');
    expect(seen).toMatchObject({ online: true, pos: { lat: 45 } });
    expect(at - seen.pos.at).toBeLessThanOrEqual(SEND_MS);
  });

  it('a restarted room whose connections are gone has lost at most a minute of positions', async () => {
    const f = fakeRoom(), room = f.wake();
    await room.create('ABCDEF');
    const a = await f.join(room, 1);
    for (let i = 0; i < 40; i++) { await vi.advanceTimersByTimeAsync(4000); await a.say({ t: 'pos', lat: 44 + i / 1000, lon: -72 }); }
    a.closed = true;
    const pos = (await f.wake().load()).members['member-0001'].pos;
    expect(Date.now() - pos.at).toBeLessThan(SAVE_MS + 4000);
  });

  it('a phone that hangs up has its last position stored, also when the room was asleep', async () => {
    for (const asleep of [false, true]) {
      const f = fakeRoom(), room = f.wake();
      await room.create('ABCDEF');
      const a = await f.join(room, 1);
      await a.say({ t: 'pos', lat: 45, lon: -72 });
      a.closed = true;                                                             // no longer listed when the room hears of it
      await (asleep ? f.wake() : room).webSocketClose(a);
      expect(f.stored.get('room').members['member-0001'].pos.lat).toBe(45);
    }
  });

  it('a location someone removes, or leaves behind does not come back after sleep', async () => {
    for (const msg of [{ t: 'share', on: false, clear: true }, { t: 'leave' }]) {
      const f = fakeRoom(), room = f.wake();
      await room.create('ABCDEF');
      const a = await f.join(room, 1);
      await f.join(room, 2);
      await a.say({ t: 'pos', lat: 45, lon: -72 });
      await a.say(msg);
      expect((await f.wake().load()).members['member-0001']?.pos ?? null).toBe(null);
      expect(a.deserializeAttachment()?.pos).toBeUndefined();
    }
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
    vi.setSystemTime(firstAlarm);                                                  // an alarm from the earlier save fires early
    await f.wake().alarm();                                                        // also when it woke the room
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

  for (const how of ['leave', 'gone']) {
    it(`someone who left gets no more group updates on another connection, until it says hello again (${how})`, async () => {
      const f = fakeRoom(), room = f.wake(), id = 'member-0001';
      await room.create('ABCDEF');
      const friend = await f.join(room, 2), a = await f.join(room, 1), other = f.connect(room);
      const { key } = a.got.find((m) => m.t === 'joined'), hello = { t: 'hello', id, name: 'Ann', key };
      await other.say(hello);
      const leave = async (since) => { const ws = how === 'gone' ? f.connect(room) : a; await ws.say({ t: how, id, key, since }); };
      /** How many updates a friend's new position brings to the other connection. */
      const updates = async () => {
        await vi.advanceTimersByTimeAsync(2 * SEND_MS);
        const n = states(other).length;
        await friend.say({ t: 'pos', lat: 44, lon: -72 });
        await vi.advanceTimersByTimeAsync(2 * SEND_MS);
        return states(other).length - n;
      };
      const { joined } = room.room.members[id];
      await leave(joined - 1);                                                     // meant an earlier stay
      expect([await updates(), a.closed, other.closed]).toEqual([1, false, false]);
      expect(states(friend).at(-1).members.find((m) => m.id === id).online).toBe(true);
      await leave(joined);
      expect(await updates()).toBe(0);
      expect(states(friend).at(-1).members.map((m) => m.id)).toEqual(['member-0002']);
      await other.say(hello);
      expect(await updates()).toBe(1);
    });
  }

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
  let f, room, friend, choice, wire, deaf, kept, signal, opened;
  const ME = 'member-0001';
  beforeEach(async () => {
    vi.useFakeTimers(); vi.setSystemTime(1_000_000);
    kept = new Map(); signal = true; opened = 0;
    const page = { addEventListener() {}, removeEventListener() {} };
    vi.stubGlobal('localStorage', { getItem: (k) => kept.get(k) ?? null, setItem: (k, v) => kept.set(k, v) });
    vi.stubGlobal('document', page);
    vi.stubGlobal('window', page);
    vi.stubGlobal('location', { protocol: 'https:', host: 'app.test' });
    f = fakeRoom(); room = f.wake();
    await room.create('ABCDEF');
    friend = await f.join(room, 2);
    choice = true;                                 // what this phone has saved: sharing, paused, or 'left'
    deaf = null;                                   // a window that gets nothing from the group
    vi.stubGlobal('WebSocket', class {
      constructor() {
        const ws = f.connect(room), ms = wire;
        let due = 0;
        const later = (fn) => { due = Math.max(Date.now() + ms, due + 5); setTimeout(fn, due - Date.now()); };   // in order, 5 ms apart
        opened++;
        this.readyState = 0;
        ws.send = (m) => { if (deaf?.ws !== this) this.onmessage({ data: m }); };
        this.close = () => { if (this.readyState !== 3) { this.readyState = 3; later(() => { ws.closed = true; this.onclose(); }); } };
        this.drop = () => { ws.closed = true; this.readyState = 3; this.onclose(); };
        ws.close = (code, reason) => { ws.closed = true; if (this.readyState === 1) { this.readyState = 3; this.onclose({ code, reason }); } };
        this.send = (m) => { if (signal) later(() => { if (!ws.closed) room.webSocketMessage(ws, m); }); };
        setTimeout(() => {
          if (signal === 'stuck') return;          // never opens, and does not fail either
          if (!signal) return this.drop();
          this.readyState = 1; this.onopen();
          if (!room.room) ws.send(JSON.stringify({ t: 'error', code: 'not_found' }));   // as GroupRoom.fetch
        });
      }
    });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  const wait = (ms) => vi.advanceTimersByTimeAsync(ms);
  const me = () => room.room.members[ME];
  /** A window of the app whose messages take `ms` to reach the group. */
  const open = async (ms) => {
    wire = ms;
    const g = new GroupClient('ABCDEF', { id: ME, name: 'Ann' }, { saved: () => choice });
    g.sharing = choice;
    await wait(2 * ms + 2 * SEND_MS);
    return g;
  };
  const save = (v, other) => { choice = v; other._saved({ key: 'weski:group' }); };

  it('its late "leave" does not take out someone who has come back', async () => {
    const a = await open(10), b = await open(3000);
    a.leave(); save('left', b);
    await wait(1100);                              // b has sent its "leave"
    expect(b.stopped).toBe(true);
    choice = true;
    const again = await open(10), back = me().joined;
    again.sendPos({ lat: 44, lon: -72 });
    await wait(5000);
    expect(me()).toMatchObject({ joined: back, sharing: true, pos: { lat: 44, lon: -72 } });
    again.stop();
  });

  it('a window that went back in before it knew takes the person out again, also before the group has answered it', async () => {
    for (const answered of [true, false]) {
      choice = true;
      const a = await open(10), b = await open(10);
      a.leave();
      await wait(100);
      expect(me()).toBeUndefined();
      wire = 10;
      b.ws.drop();
      if (!answered) deaf = b;
      await wait(1100);                            // b has not heard of the "leave" yet
      expect(me()).toBeDefined();
      save('left', b);
      await wait(1100);
      expect([me(), b.stopped]).toEqual([undefined, true]);
      deaf = null;
    }
  });

  it('a new name given there just after leaving does not bring the person back', async () => {
    const a = await open(10), b = await open(10);
    a.leave(); save('left', b);
    await wait(500);
    deaf = b;                                      // the group's answer is still on its way
    b.updateProfile({ ...b.profile, name: 'Anna' });
    await wait(100);
    expect(me().name).toBe('Anna');
    await wait(1000);
    expect([me(), b.stopped]).toEqual([undefined, true]);
  });

  it('left and back, and much later left again without a connection: the other window takes the person out', async () => {
    const a = await open(10), b = await open(10);
    a.leave(); save('left', b);
    await wait(500);
    save(true, b);
    const again = await open(10);
    expect(b.stopped).toBe(false);
    await wait(60000);
    again.ws.drop();
    again.leave(); save('left', b);
    await wait(1100);
    expect([me(), b.stopped]).toEqual([undefined, true]);
  });

  it("the person's own leave always works, also from a window that missed their coming back", async () => {
    const a = await open(10), b = await open(10);
    deaf = b;
    a.leave();
    await wait(100);
    const again = await open(10);
    expect(me().joined).toBeGreaterThan(b.since);
    b.leave();
    await wait(100);
    expect(me()).toBeUndefined();
    again.stop();
  });

  it('a "leave" from an older app, or with something else than a time, ends the stay; one that means an earlier stay changes nothing', () => {
    const joined = (since) => {
      const r = newRoom('ABCDEF', 1);
      applyMessage(r, null, { t: 'hello', id: ME, name: 'Ann' }, 50);
      return [applyMessage(r, ME, { t: 'leave', since }, 60).left, !!r.members[ME]];
    };
    for (const since of [undefined, null, '1', {}, true, 50, 51]) expect([since, ...joined(since)]).toEqual([since, true, false]);
    expect(joined(49)).toEqual([undefined, true]);
  });

  it('only the viewer gets the time they joined', async () => {
    const a = await open(10);
    const mine = me().joined, theirs = room.room.members['member-0002'].joined;
    expect(a.since).toBe(mine);
    expect(mine).not.toBe(theirs);
    const all = states(friend).filter((s) => s.members.length === 2);
    expect(all.length).toBeGreaterThan(0);
    for (const s of all) {
      expect(s.since).toBe(theirs);
      expect(JSON.stringify({ ...s, now: 0 })).not.toContain(String(mine));
    }
    expect(publicState(room.room, new Set(), 1).since).toBeUndefined();
    a.stop();
  });

  describe('a "leave" that had no signal (#450)', () => {
    const entry = () => JSON.parse(kept.get('weski:groupkeys')).ABCDEF;
    const lose = (g) => { signal = false; g.ws.drop(); };
    /** Nothing is waiting to be told, and nothing more is tried. */
    const quiet = async () => { const n = opened; await wait(120000); expect(opened).toBe(n); };

    it('is told once there is signal again, without showing the person as back to the others', async () => {
      const a = await open(10);
      a.setSharing(true);
      await wait(1100);
      lose(a);
      await wait(1100);
      a.leave(); choice = 'left';
      await wait(60000);
      expect([!!me(), entry().gone > 0]).toEqual([true, true]);
      signal = true; friend.got.length = 0;
      await wait(20000);
      expect(me()).toBeUndefined();
      expect(states(friend).length).toBeGreaterThan(0);
      for (const s of states(friend)) expect(s.members.find((m) => m.id === ME)?.online ?? false).toBe(false);
      expect(entry()).toMatchObject({ id: ME, key: room.room.left[ME].key });
      expect('gone' in entry()).toBe(false);
      await quiet();
    });

    it('is told when the app was closed in between and is opened again', async () => {
      const a = await open(10);
      lose(a); a.leave();
      const now = Date.now();
      vi.clearAllTimers(); vi.setSystemTime(now);  // closed (clearing the timers also sets the clock back)
      signal = true;
      await wait(60000);
      expect(me()).toBeDefined();
      vi.resetModules();
      await import('../src/group.js');
      await wait(1000);
      expect(me()).toBeUndefined();
      await quiet();
    });

    it('is told again when the connection only looked open; one the group confirmed is not', async () => {
      const a = await open(10);
      signal = false;
      a.leave();
      await wait(1000);
      signal = true;
      expect(me()).toBeDefined();
      await wait(20000);
      expect(me()).toBeUndefined();
      const b = await open(10);
      b.leave();
      await wait(100);
      expect([me(), 'gone' in entry()]).toEqual([undefined, false]);
      await quiet();
    });

    it('is kept too by a window that ends itself because the person left in another one', async () => {
      const b = await open(10);
      signal = false;
      save('left', b);
      await wait(1100);
      expect([b.stopped, !!me()]).toEqual([true, true]);
      signal = true;
      await wait(20000);
      expect(me()).toBeUndefined();
    });

    it('is dropped when the person comes back first', async () => {
      const a = await open(10);
      lose(a); a.leave();
      signal = true;
      const again = await open(10);
      await wait(60000);
      expect([!!me(), again.stopped, 'gone' in entry()]).toEqual([true, false, false]);
      again.stop();
    });

    it('does not take out someone who came back while it was on its way, said later or stuck in the old connection', async () => {
      for (const stuck of [false, true]) {
        choice = true;
        const a = await open(stuck ? 3000 : 10);
        wire = 3000;
        if (!stuck) lose(a);
        a.leave();
        if (!stuck) { signal = true; await wait(15100); }                          // told on a slow connection
        const before = me().joined, again = await open(10);
        expect(me().joined).toBeGreaterThan(before);
        again.setSharing(true);
        await wait(5000);
        expect(me()).toMatchObject({ sharing: true });
        again.leave();
        await wait(20000);
        expect(me()).toBeUndefined();
      }
    });

    it('a window that still reads "left" when the person is coming back keeps no "leave" for the new stay', async () => {
      for (const order of ['before the group has answered', 'after it']) {
        choice = true;
        const a = await open(10), b = await open(10);
        deaf = b;                                  // it knows only of the stay before
        b.h.saved = () => 'left';
        a.leave();
        if (order === 'after it') await open(10);
        b._saved({ key: 'weski:group' });          // looks again in a second
        if (order !== 'after it') {
          await wait(990);
          wire = 10;
          new GroupClient('ABCDEF', { id: ME, name: 'Ann' }, { saved: () => choice });
        }
        await wait(1100);
        expect([order, b.stopped, !!me()]).toEqual([order, true, true]);
        await wait(40000);
        expect([order, !!me(), 'gone' in entry()]).toEqual([order, true, false]);
      }
    });

    it('is not replaced by that of a window that knows only an earlier stay', async () => {
      const a = await open(10), b = await open(10);
      deaf = b;
      a.leave();
      const again = await open(10);
      lose(again); again.leave();
      const { since } = entry();
      save('left', b);
      await wait(1100);
      expect([b.stopped, entry().since]).toEqual([true, since]);
      signal = true;
      await wait(20000);
      expect(me()).toBeUndefined();
    });

    it('is told by the window that is still open when the one it was said in was closed', async () => {
      const b = await open(10);
      const a = new GroupClient('ABCDEF', { id: ME, name: 'Ann' }, { saved: () => choice });
      deaf = a;                                    // it has not heard of any stay
      await wait(2100);
      lose(b); b.leave();
      const now = Date.now();
      vi.clearAllTimers(); vi.setSystemTime(now);  // b is closed
      save('left', a);
      await wait(1100);
      expect([a.stopped, a.since, !!me()]).toEqual([true, undefined, true]);
      signal = true;
      await wait(16000);
      expect(me()).toBeUndefined();
      await quiet();
      expect(vi.getTimerCount()).toBe(0);
    });

    it('is kept when the person leaves before the group has answered, if an earlier stay is known', async () => {
      (await open(10)).stop();
      await wait(1000);
      signal = false;
      new GroupClient('ABCDEF', { id: ME, name: 'Ann' }, { saved: () => choice }).leave();
      await wait(1000);
      signal = true;
      expect(me()).toBeDefined();
      await wait(20000);
      expect(me()).toBeUndefined();
    });

    describe('is told at once, over one connection', () => {
      let on;
      const fire = (k) => on[k].forEach((fn) => fn());
      beforeEach(async () => {
        on = {};
        const page = { addEventListener: (k, fn) => (on[k] ||= []).push(fn), removeEventListener: (k, fn) => { on[k] = on[k].filter((g) => g !== fn); } };
        vi.stubGlobal('document', page); vi.stubGlobal('window', page);
        vi.resetModules();
        const { GroupClient: Client } = await import('../src/group.js');
        wire = 10;
        const a = new Client('ABCDEF', { id: ME, name: 'Ann' }, { saved: () => true });
        await wait(2100);
        lose(a); a.leave();
        signal = true; opened = 0;
      });

      for (const k of ['online', 'visibilitychange']) {
        it(`on "${k}"`, async () => {
          for (let i = 0; i < 3; i++) fire(k);
          await wait(1000);
          expect([me(), opened]).toEqual([undefined, 1]);
        });
      }

      it('and again when that one never opens', async () => {
        signal = 'stuck';
        fire('online');
        await wait(1000);
        signal = true;
        await wait(12000);
        expect([!!me(), opened]).toEqual([true, 1]);
        await wait(4000);
        expect([me(), opened]).toEqual([undefined, 2]);
      });
    });

    it('stops when the group no longer exists, and after the time in which the group stops showing the person', async () => {
      const a = await open(10);
      lose(a); a.leave();
      await wait(AWAY_MS - 60000);
      expect(entry().gone).toBeGreaterThan(0);
      await wait(90000);
      expect('gone' in entry()).toBe(false);
      await quiet();
      signal = true;
      const b = await open(10);
      lose(b); b.leave();
      await room.wipe('expired');
      signal = true;
      await wait(20000);
      expect(entry()).toBeUndefined();
      await quiet();
      expect(TELL_MS).toBe(AWAY_MS);
    });

    it('is tried once with a server that does not know the message yet, and changes nothing there', async () => {
      const a = await open(10), real = room.webSocketMessage.bind(room);
      room.webSocketMessage = (ws, m) => real(ws, m.replace('"t":"gone"', '"t":"unknown"'));
      lose(a); a.leave();
      signal = true;
      await wait(20000);
      expect([!!me(), 'gone' in entry()]).toEqual([true, false]);
      await quiet();
    });

    it('with nothing kept on the phone, leaving works as it did', async () => {
      vi.stubGlobal('localStorage', { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } });
      const a = await open(10);
      a.leave();
      await wait(100);
      expect(me()).toBeUndefined();
      const b = await open(10);
      lose(b);
      expect(() => b.leave()).not.toThrow();
      await quiet();
    });

    it('only the member\'s own key counts, and every answer is the same', async () => {
      const a = await open(10), { key } = me(), since = me().joined;
      const before = structuredClone(room.room);
      const say = async (msg) => { const ws = f.connect(room); await ws.say({ t: 'gone', ...msg }); return [ws.got, ws.code]; };
      const answer = [[{ t: 'gone' }], 1000];
      for (const msg of [{}, { id: ME, since }, { id: ME, key: 'guess', since }, { id: ME, key: room.room.members['member-0002'].key, since }, { id: ME, key },
        { id: ME, key, since: since - 1 }, { id: 'nobody-0009', key, since }, { id: 'constructor', key, since }]) expect(await say(msg), JSON.stringify(msg)).toEqual(answer);
      expect(room.room).toEqual(before);
      await a.ws.send(JSON.stringify({ t: 'gone', id: 'member-0002', key: room.room.members['member-0002'].key, since: Date.now() }));
      await wait(100);
      expect(room.room.members['member-0002']).toBeDefined();                     // a joined connection is one member
      expect(await say({ id: ME, key, since })).toEqual(answer);
      expect(me()).toBeUndefined();
      a.stop();
    });

    it('works in a full group and takes no place there', () => {
      const r = newRoom('ABCDEF', 1);
      const keys = Array.from({ length: MAX_MEMBERS }, (_, i) => applyMessage(r, null, { t: 'hello', id: `member-${1000 + i}`, name: 'P' }, 50).key);
      expect(applyMessage(r, null, { t: 'gone', id: 'member-1005', key: keys[5], since: 50 }, 60)).toEqual({ changed: true, gone: true });
      expect([Object.keys(r.members).length, r.owner]).toEqual([MAX_MEMBERS - 1, 'member-1000']);
    });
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
    const spoken = async (code) => (await (await call(env, '/api/groups/voice/stowe', '1.1.1.1', { 'x-group': code, 'x-member': 'member-0001' })).json()).voice;
    const listed = () => store.rows('SELECT code FROM made_groups').map((r) => r.code);
    return { env, store, session, account, pay, create, group, spoken, listed, at };
  };

  it('members have spoken directions while the creator\'s pass lasts; the group itself goes on after it', async () => {
    const w = await world();
    w.pay(START + 6 * HOUR);
    const { code, ws, room } = await w.group();
    vi.setSystemTime(START + 6 * HOUR - 1);
    expect(await w.spoken(code)).toBe(true);
    vi.setSystemTime(START + 6 * HOUR);
    expect(await w.spoken(code)).toBe(false);
    await ws.say({ t: 'share', on: true });
    await ws.say({ t: 'pos', lat: 44, lon: -72 });
    await ws.say({ t: 'meet', point: { lat: 44, lon: -72, name: 'Lodge' } });
    expect(room.room.members['member-0001'].pos.lat).toBe(44);
    expect(room.room.meet.name).toBe('Lodge');
    w.pay(START + 30 * DAY);                                                       // renewed: the voice comes back
    expect(await w.spoken(code)).toBe(true);
  });

  it('an account without a pass creates groups, but gives no spoken directions until it has one (owners, 2026-12-29)', async () => {
    const w = await world();
    const { code, ws, room } = await w.group();
    await ws.say({ t: 'meet', point: { lat: 44, lon: -72, name: 'Lodge' } });
    expect(room.room.meet.name).toBe('Lodge');
    expect(await w.spoken(code)).toBe(false);
    w.pay(START + 5 * DAY);
    expect(await w.spoken(code)).toBe(true);
  });

  it('without a pass the limits per account still hold, and signed out no group is made', async () => {
    const w = await world();
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) await w.group();
    expect((await w.create()).status).toBe(409);
    for (const cookie of ['', `sw_session=${'0'.repeat(64)}`]) {
      const res = await w.create(cookie);
      expect(res.status).toBe(401);
      expect((await res.json()).error).toBe('sign_in');
    }
    expect(w.listed()).toHaveLength(GROUPS_PER_ACCOUNT);
  });

  it('a pass renewed before it ends never interrupts the group, and a free day counts as a pass', async () => {
    const w = await world();
    expect(await w.store.startTrial(w.session, 'net')).toEqual({ ok: true });
    const { code } = await w.group();
    vi.setSystemTime(START + 20 * HOUR);
    w.pay(START + 5 * DAY);
    for (const t of [23, 25, 60, 119]) { vi.setSystemTime(START + t * HOUR); expect(await w.spoken(code), `${t} h`).toBe(true); }
    vi.setSystemTime(START + 5 * DAY);
    expect(await w.spoken(code)).toBe(false);
  });

  it('an owner account has no end; a group of a deleted account keeps spoken directions for at most a day', async () => {
    const w = await world({ COMP_EMAILS: 'ski@example.com' });
    const { code } = await w.group();
    vi.setSystemTime(START + 30 * DAY);
    expect(await w.spoken(code)).toBe(true);
    expect(w.listed()).toEqual([code]);
    await w.store.deleteAccount(w.session);
    expect(w.listed()).toEqual([]);
    vi.setSystemTime(START + 30 * DAY + PASS_CHECK_MS);
    expect(await w.spoken(code)).toBe(false);
  });

  it('a group with no record of its creator\'s pass has spoken directions for a week, also when its room slept in between', async () => {
    const w = await world(), { f, room } = w.at('ABCDEF');
    await room.create('ABCDEF');
    const ws = f.connect(room);
    await ws.say({ t: 'hello', id: 'member-0001', name: 'Ann', resort: 'stowe' });
    expect(await w.spoken('ABCDEF')).toBe(true);
    const again = () => f.wake(w.env).isMember('member-0001', 'stowe');             // a room that just woke up
    vi.setSystemTime(START + OLD_GROUP_PASS_MS - 1);
    expect(await again()).toBe(true);
    vi.setSystemTime(START + OLD_GROUP_PASS_MS);
    expect(await again()).toBe(false);
    expect(await w.spoken('ABCDEF')).toBe(false);
  });

  it('a group made while everything is free is not bound to its creator\'s pass', async () => {
    const w = await world();
    w.env.PAYWALL = 'off';
    const { code } = await w.group();
    w.env.PAYWALL = 'on';
    expect(await w.spoken(code)).toBe(true);
  });

  it('a group that closes while its creator\'s pass is being checked gives no spoken directions', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const { code, ws, f, room } = await w.group(), pass = w.store.groupPass;
    vi.setSystemTime(START + PASS_CHECK_MS);
    w.store.groupPass = async (c) => { const until = pass.call(w.store, c); await ws.say({ t: 'close' }); return until; };
    expect(await room.isMember('member-0001', 'stowe')).toBe(false);
    expect(f.stored.has('room')).toBe(false);
    expect(await w.spoken(code)).toBe(false);
  });

  it('only a member\'s own number gets spoken directions', async () => {
    const w = await world();
    w.pay(START + 30 * DAY);
    const { room } = await w.group();
    for (const id of ['constructor', 'hasOwnProperty', 'member-0002']) expect(await room.isMember(id, 'stowe'), id).toBe(false);
    expect(await room.isMember('member-0001', 'stowe')).toBe(true);
  });

  it('groups asked for at the same moment share the three places, and those made keep their spoken directions', async () => {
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
    for (const code of made) expect(await w.spoken(code)).toBe(true);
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

  it('group places are counted per address, however it is written, and other people have their own', async () => {
    const w = await world(), cookie = async (email) => `sw_session=${(await w.store.openSession(email, 'iPhone')).session}`;
    for (let i = 0; i < GROUPS_PER_ACCOUNT; i++) expect((await w.create()).status).toBe(200);
    expect((await w.create(await cookie('ski+two@example.com'))).status).toBe(409);
    expect((await w.create(await cookie('snow@example.com'))).status).toBe(200);
    expect(w.store.rows('SELECT email FROM accounts ORDER BY email').map((r) => r.email)).toEqual(['ski+two@example.com', 'ski@example.com', 'snow@example.com']);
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

describe('group room: a report whose email fails', () => {
  let sent, fail;
  beforeEach(() => {
    vi.useFakeTimers(); vi.setSystemTime(1_000_000);
    sent = []; fail = true;
    vi.stubGlobal('fetch', async (url, init) => { if (fail) return new Response('{}', { status: 500 }); sent.push(JSON.parse(init.body)); return new Response('{}', { status: 200 }); });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  const held = (f) => [...f.stored.keys()].filter((k) => k.startsWith('held:'));
  const report = async (env = true) => {
    const f = fakeRoom(), room = f.wake(env);
    await room.create('ABCDEF');
    await f.join(room, 0);
    const ws = await f.join(room, 1);
    await ws.say({ t: 'report', id: 'member-0000', why: 'other', note: 'please look' });
    await vi.advanceTimersByTimeAsync(10);
    return { f, room, ws, last: () => ws.got.filter((m) => m.t === 'reported' || m.t === 'error').at(-1) };
  };

  it('is kept and sent again within the hour', async () => {
    const { f, room, last } = await report();
    expect(last()).toMatchObject({ t: 'reported' });
    expect(held(f)).toHaveLength(1);
    expect(f.stored.get('room').heldDue).toBe(f.log.alarm);
    expect(f.log.alarm).toBeLessThanOrEqual(Date.now() + 3600e3);
    fail = false;
    vi.setSystemTime(f.log.alarm);
    await room.alarm();
    expect(sent.at(-1).text).toContain('please look');
    expect(held(f)).toHaveLength(0);
  });

  it('is not kept once its email went out', async () => {
    fail = false;
    const { f, last } = await report();
    expect(last()).toMatchObject({ t: 'reported' });
    expect(sent).toHaveLength(1);
    expect(held(f)).toHaveLength(0);
  });

  it('is never called sent when it was neither emailed nor kept', async () => {
    const { f, last } = await report({});   // no mail settings
    expect(last()).toMatchObject({ t: 'error', code: 'report_limit' });
    expect(held(f)).toHaveLength(0);
  });
});
