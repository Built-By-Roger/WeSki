// Powder alerts on the server (issue #1020): the records in the Accounts store (on a real SQLite database), the evening
// check, and the message itself against the standard's own example.
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { webcrypto } from 'node:crypto';
import { cleanFollow, dueMountains, powderEvening, powderRun, powderTables, MESSAGES_PER_CALL } from '../worker/powder.js';
import { cleanSub, encrypt, pushHost, pushKeys, sendPush, usableKey, vapid } from '../worker/webpush.js';
import { makeKeys } from '../tools/push_key.mjs';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));
const { Accounts, POWDER_SAVES_PER_HOUR } = await import('../worker/stores.js');
const worker = (await import('../worker/index.js')).default;
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');

function store(env = {}) {
  const db = new DatabaseSync(':memory:');
  const sql = {
    exec(q, ...args) {
      if (!args.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; }
      const st = db.prepare(q);
      return /^\s*(SELECT|PRAGMA)/i.test(q) ? st.all(...args) : (st.run(...args), []);
    },
  };
  const a = new Accounts({ storage: { sql } }, env);
  a.writes = () => db.prepare('SELECT total_changes() AS n').get().n;
  a.count = (table) => sql.exec(`SELECT COUNT(*) AS n FROM ${table}`)[0].n;
  return a;
}
const env = { VAPID_KEYS: await makeKeys(), PAYWALL: 'on' };
const PHONE_KEY = (await makeKeys()).split('.')[0];   // a browser's key is of the same kind
const sub = (n) => ({ endpoint: `https://fcm.googleapis.com/fcm/send/${n}`, p256dh: PHONE_KEY, auth: 'a'.repeat(22) });
const follow = (n, ids = ['jay-peak'], cm = 15) => ({ sub: sub(n), ids, cm, zones: Object.fromEntries(ids.map((id) => [id, 'America/New_York'])) });
const M = '2027-01-11', SNOW = { cm: 22.4, hours: 24 };
const NOW = Date.UTC(2027, 0, 10, 23, 5);   // 18:05 in Vermont
/** A skier signed in on one device, with the free day on. */
async function skier(a, name, trial = true) {
  const { session, account } = await a.openSession(`${name}@example.com`, '');
  if (trial) await a.startTrial(session);
  return { session, account };
}

describe('the records', () => {
  it('needs a sign-in and a pass, and replaces what the device had', async () => {
    const a = store(env);
    expect(await a.powderSet('0'.repeat(64), follow(1), true)).toBeNull();
    const free = await skier(a, 'free', false);
    expect(await a.powderSet(free.session, follow(1), true)).toEqual({ error: 'pass_required' });
    expect(await a.powderSet(free.session, follow(1), false)).toEqual({ ok: true });   // paywall off
    await a.powderSet(free.session, follow(1, ['stowe', 'vail']), false);
    expect(a.powderFollowed().map((r) => r.resort).sort()).toEqual(['stowe', 'vail']);
    expect(a.count('powder')).toBe(1);
  });

  it('goes with the switch, the sign-out, the two-device limit and the account', async () => {
    const empty = (a) => ['powder', 'powder_follow', 'powder_resorts'].map((t) => a.count(t));
    for (const end of [
      (a, s) => a.powderOff(s.session), (a, s) => a.signOut(s.session), (a, s) => a.signOutAll(s.session), (a, s) => a.deleteAccount(s.session),
      async (a) => { await a.openSession('one@example.com', ''); await a.openSession('one@example.com', ''); },
    ]) {
      const a = store(env), s = await skier(a, 'one');
      await a.powderSet(s.session, follow(1), true);
      expect(empty(a)).toEqual([1, 1, 1]);
      await end(a, s);
      expect(empty(a), String(end)).toEqual([0, 0, 0]);
    }
  });

  it('the same browser signed in again is one device, and is not told twice', async () => {
    const a = store(env), s = await skier(a, 'one');
    await a.powderSet(s.session, follow(1), true);
    expect(a.powderClaim('jay-peak', M, SNOW)).toHaveLength(1);
    const again = await a.openSession('one@example.com', '');
    await a.powderSet(again.session, follow(1), true);
    expect(a.count('powder')).toBe(1);
    expect(a.powderClaim('jay-peak', M, SNOW)).toHaveLength(0);
  });

  it('tells each follower by their own amount, once, and is then done for the evening', async () => {
    const a = store(env);
    for (const [name, cm] of [['low', 10], ['high', 30]]) await a.powderSet((await skier(a, name)).session, follow(name, ['jay-peak'], cm), true);
    expect(a.powderClaim('jay-peak', M, SNOW).map((r) => r.endpoint)).toEqual([sub('low').endpoint]);
    expect(a.powderFollowed()[0].done).toBe(M);
    expect(a.powderClaim('jay-peak', '2027-01-12', SNOW)).toEqual([]);              // the same snowfall
    a.powderClaim('jay-peak', '2027-01-13', { cm: 0, hours: 24 });
    expect(a.powderClaim('jay-peak', '2027-01-14', SNOW)).toHaveLength(1);
  });

  it('a mountain with an amount of its own is told by that one, and changing it is kept', async () => {
    const a = store(env), s = await skier(a, 'one'), both = (cms) => ({ ...follow(1, ['jay-peak', 'stowe'], 15), cms });
    await a.powderSet(s.session, both({ 'jay-peak': 30 }), true);
    expect([a.powderClaim('jay-peak', M, SNOW).length, a.powderClaim('stowe', M, SNOW).length]).toEqual([0, 1]);
    const before = a.writes();
    await a.powderSet(s.session, both({ 'jay-peak': 30 }), true);
    expect(a.writes()).toBe(before);
    await a.powderSet(s.session, both({}), true);
    expect([a.powderClaim('jay-peak', M, SNOW).length, a.powderClaim('stowe', M, SNOW).length]).toEqual([1, 0]);
  });

  it('an unknown forecast tells no one and leaves the mountain to be looked at again', async () => {
    const a = store(env);
    await a.powderSet((await skier(a, 'one')).session, follow(1), true);
    for (const snow of [null, { cm: 3, hours: 8 }]) expect(a.powderClaim('jay-peak', M, snow)).toEqual([]);
    expect(a.powderFollowed()[0].done).toBeNull();
  });

  it('a pass that ended: not told, and the record goes', async () => {
    const a = store(env), s = await skier(a, 'one');
    await a.powderSet(s.session, follow(1), true);
    a.sql.exec('UPDATE accounts SET trial_until = 1');
    expect(a.powderClaim('jay-peak', M, SNOW)).toEqual([]);
    expect(a.count('powder')).toBe(0);
  });

  it('writes nothing when the phone sends the same again, and takes so many changes an hour from one account', async () => {
    const a = store(env), s = await skier(a, 'one');
    await a.powderSet(s.session, follow(1, ['jay-peak', 'stowe']), true);
    const before = a.writes();
    for (let i = 0; i < POWDER_SAVES_PER_HOUR + 5; i++) expect(await a.powderSet(s.session, follow(1, ['stowe', 'jay-peak']), true)).toEqual({ ok: true });
    expect(a.writes()).toBe(before);
    for (let i = 1; i < POWDER_SAVES_PER_HOUR; i++) expect(await a.powderSet(s.session, follow(1, ['jay-peak'], i % 2 ? 10 : 20), true)).toEqual({ ok: true });
    expect(await a.powderSet(s.session, follow(1, ['vail']), true)).toEqual({ error: 'too_many' });
    expect(a.powderFollowed().map((r) => r.resort)).toEqual(['jay-peak']);
    expect(await a.powderSet((await skier(a, 'two')).session, follow(2), true)).toEqual({ ok: true });
  });

  it('one device’s end leaves the others and their mountains', async () => {
    const a = store(env), one = await skier(a, 'one'), two = await skier(a, 'two');
    await a.powderSet(one.session, follow(1, ['jay-peak', 'stowe']), true);
    await a.powderSet(two.session, follow(2, ['jay-peak']), true);
    await a.signOut(one.session);
    expect(a.powderFollowed().map((r) => r.resort)).toEqual(['jay-peak']);
    expect(a.count('powder')).toBe(1);
  });

  it('once a day the records of ended passes go, whether or not it snows; running ones stay', async () => {
    const a = store(env), [free, paid, over] = [await skier(a, 'free'), await skier(a, 'paid', false), await skier(a, 'over')];
    a.sql.exec('INSERT INTO purchases (id, account, plan, status, starts, ends) VALUES (?, ?, ?, ?, ?, ?)', 'p1', paid.account, 'season', 'paid', 1, Date.now() + 864e5);
    for (const [i, s] of [free, paid, over].entries()) expect(await a.powderSet(s.session, follow(i, [['vail'], ['stowe'], ['jay-peak']][i]), true)).toEqual({ ok: true });
    a.sql.exec('UPDATE accounts SET trial_until = 1 WHERE id = ?', over.account);
    expect(a.powderDaily(Date.now())).toBe(1);
    expect(a.powderFollowed().map((r) => r.resort).sort()).toEqual(['stowe', 'vail']);
    a.sql.exec('UPDATE accounts SET trial_until = 1');
    expect(await a.powderSet(free.session, follow(0, ['vail']), true)).toEqual({ error: 'pass_required' });
    expect(a.powderFollowed().map((r) => r.resort)).toEqual(['stowe']);             // the app asked again without a pass: gone at once
  });

  it('those a message did not get through to come after everyone else', async () => {
    const a = store(env), n = MESSAGES_PER_CALL;
    for (let i = 0; i < n + 5; i++) await a.powderSet((await skier(a, 's' + i)).session, follow(i), true);
    const first = a.powderClaim('jay-peak', M, SNOW);
    a.powderSent('jay-peak', { later: first.map((r) => r.session) });
    const next = a.powderClaim('jay-peak', M, SNOW);
    expect(next).toHaveLength(n);
    expect(next.slice(0, 5).map((r) => r.endpoint)).toEqual([0, 1, 2, 3, 4].map((i) => sub(n + i).endpoint));
  });

  it('tables made before the time zone was kept get the new columns', () => {
    const db = new DatabaseSync(':memory:');
    db.exec('CREATE TABLE powder_follow (resort TEXT, session TEXT, last TEXT, PRIMARY KEY (resort, session)); CREATE TABLE powder_resorts (resort TEXT PRIMARY KEY, done TEXT, tried INTEGER DEFAULT 0);');
    const sql = { exec: (q, ...args) => { if (!args.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; } return db.prepare(q).all(...args); } };
    powderTables(sql); powderTables(sql);
    const cols = (t) => sql.exec(`PRAGMA table_info(${t})`).map((c) => c.name);
    expect([cols('powder_follow').slice(-2), cols('powder_resorts').at(-1)]).toEqual([['tries', 'cm'], 'tz']);
  });

  it('more followers than one call may send to: the rest in the next run', async () => {
    const a = store(env);
    for (let i = 0; i < MESSAGES_PER_CALL + 3; i++) await a.powderSet((await skier(a, 's' + i)).session, follow(i), true);
    expect(a.powderClaim('jay-peak', M, SNOW)).toHaveLength(MESSAGES_PER_CALL);
    expect(a.powderFollowed()[0].done).toBeNull();
    expect(a.powderClaim('jay-peak', M, SNOW)).toHaveLength(3);
    expect(a.powderFollowed()[0].done).toBe(M);
  });
});

describe('the evening check', () => {
  const weather = (snow, fetched = NOW - 3600e3) => ({ fetchedAt: new Date(fetched).toISOString(), summit: { hourly: { time: Array.from({ length: 48 }, (_, i) => new Date(Date.UTC(2027, 0, 10, i)).toISOString().slice(0, 16)), snowfall: Array(48).fill(snow) } } });
  const here = (w, kept = false) => ({ lastGood: vi.fn(async () => w), history: async () => null, keep: vi.fn(async () => ({ kept })) });
  const TZ = 'America/New_York';
  const run = (a, h, send) => powderEvening(h, a, env, 'jay-peak', TZ, NOW, { site: 'https://x.example', send });

  it('takes the mountains where it is 18:00 to 21:00, longest waiting first, not those done', () => {
    const rows = [{ resort: 'a', done: null, tried: 5, tz: TZ }, { resort: 'b', done: null, tried: 1, tz: TZ }, { resort: 'c', done: M, tried: 0, tz: TZ }, { resort: 'd', done: null, tried: 0, tz: 'Europe/Zurich' }, { resort: 'unknown', done: null, tried: 0, tz: null }];
    const due = (...args) => dueMountains(rows, ...args).map((r) => r.resort);
    expect(due(NOW)).toEqual(['b', 'a']);
    expect(due(NOW, 1)).toEqual(['b']);
    expect(due(NOW + 3 * 3600e3)).toEqual([]);       // 21:05
    expect(due(NOW - 6 * 3600e3)).toEqual(['d']);    // 18:05 in Zurich
  });

  it('sends the mountain and the snow, once', async () => {
    const a = store(env);
    await a.powderSet((await skier(a, 'one')).session, follow(1), true);
    const send = vi.fn(async () => 'sent'), h = here(weather(1));
    expect(await run(a, h, send)).toMatchObject({ sent: 1 });
    expect(send.mock.calls[0][2]).toEqual({ m: M, s: [['jay-peak', 24]] });
    expect(send.mock.calls[0][3].ttlS).toBe(15 * 3600);
    expect(h.keep).not.toHaveBeenCalled();
    await run(a, h, send);
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('an old forecast is fetched again first and nothing is sent in that run; one that stays too old tells no one', async () => {
    const a = store(env), send = vi.fn(async () => 'sent');
    await a.powderSet((await skier(a, 'one')).session, follow(1), true);
    expect(await run(a, here(weather(1, NOW - 7 * 3600e3), true), send)).toEqual({ id: 'jay-peak', refreshed: true });
    await run(a, here(weather(1, NOW - 13 * 3600e3)), send);
    await run(a, here(null), send);
    expect(send).not.toHaveBeenCalled();
    await run(a, here(weather(1, NOW - 7 * 3600e3)), send);                          // 7 hours, could not be renewed: still good
    expect(send).toHaveBeenCalledTimes(1);
  });

  it('a busy push service is tried again; an address that is gone is deleted', async () => {
    const a = store(env);
    await a.powderSet((await skier(a, 'one')).session, follow(1), true);
    expect(await run(a, here(weather(1)), async () => 'later')).toMatchObject({ later: 1 });
    expect(a.powderFollowed()[0].done).toBeNull();
    expect(await run(a, here(weather(1)), async () => 'gone')).toMatchObject({ gone: 1 });
    expect(a.count('powder')).toBe(0);
  });

  it('without the key nothing is asked; with it, one small question when nobody follows anything', async () => {
    const accounts = { powderFollowed: vi.fn(async () => []) };
    await powderRun({}, NOW, { accounts });
    expect(accounts.powderFollowed).not.toHaveBeenCalled();
    await powderRun(env, NOW, { accounts });
    expect(accounts.powderFollowed).toHaveBeenCalledTimes(1);
  });

  it('one mountain that fails does not stop the others', async () => {
    const a = store(env);
    await a.powderSet((await skier(a, 'one')).session, follow(1, ['jay-peak', 'stowe']), true);
    const log = vi.spyOn(console, 'log').mockImplementation(() => {});
    const out = await powderRun(env, NOW, { accounts: a,
      store: (id) => ({ powderEvening: async (_, tz) => { expect(tz).toBe(TZ); if (id === 'stowe') throw new Error('down'); return { id, sent: 1 }; } }) });
    log.mockRestore();
    expect(out).toContainEqual({ id: 'jay-peak', sent: 1 });
    expect(out).toContainEqual({ id: 'stowe', error: 'down' });
    expect(a.powderFollowed().every((r) => r.tried === NOW)).toBe(true);
  });
});

describe('the message', () => {
  it('encrypts the standard’s example exactly (RFC 8291, section 5: published test values, not our keys)', async () => {
    const pub = 'BP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A8', d = 'yfWPiYE-n46HLnH0KqZOF1fJJU3MYrct3AELtAQ-oRw';
    const raw = Buffer.from(pub, 'base64url'), xy = { x: raw.subarray(1, 33).toString('base64url'), y: raw.subarray(33).toString('base64url') };
    const key = (jwk, use) => webcrypto.subtle.importKey('jwk', { kty: 'EC', crv: 'P-256', ...xy, ...jwk }, { name: 'ECDH', namedCurve: 'P-256' }, true, use);
    const out = await encrypt('When I grow up, I want to be a watermelon',
      { p256dh: 'BCVxsr7N_eNgVRqvHtD0zTZsEc6-VV-JvLexhqUzORcxaOzi6-AYWXvTBHm4bjyPjs7Vd8pZGH6SRpkNtoIAiw4', auth: 'BTBZMqHH6r4Tts7J_aSIgg' },
      { privateKey: await key({ d }, ['deriveBits']), publicKey: await key({}, []) }, Buffer.from('DGv6ra1nlYgDCS1FRnbzlw', 'base64url'));
    expect(Buffer.from(out).toString('base64url')).toBe('DGv6ra1nlYgDCS1FRnbzlwAAEABBBP4z9KsN6nGRTbVYI_c7VJSPQTBtkgcy27mlmlMoZIIgDll6e3vCYLocInmYWAmS6TlzAC8wEqKK6PBru3jl7A_yl95bQpu6cVPTpK4Mqgkf1CXztLVBSt2Ks3oZwbuwXPXLWyouBWLVWGNWQexSgSxsj_Qulcy4a-fN');
  });

  it('is signed so the push service can check it with the public key', async () => {
    const keys = pushKeys(env), h = await vapid(keys, 'https://fcm.googleapis.com', 'https://x.example', NOW);
    const [, t, k] = /^vapid t=([^,]+), k=(.+)$/.exec(h), [head, body, sig] = t.split('.');
    const key = await webcrypto.subtle.importKey('raw', Buffer.from(k, 'base64url'), { name: 'ECDSA', namedCurve: 'P-256' }, false, ['verify']);
    expect(await webcrypto.subtle.verify({ name: 'ECDSA', hash: 'SHA-256' }, key, Buffer.from(sig, 'base64url'), Buffer.from(`${head}.${body}`))).toBe(true);
    expect(JSON.parse(Buffer.from(body, 'base64url'))).toEqual({ aud: 'https://fcm.googleapis.com', exp: NOW / 1000 + 43200, sub: 'https://x.example' });
  });

  it('goes only to the browser makers’ push services', async () => {
    for (const ok of ['https://fcm.googleapis.com/fcm/send/x', 'https://updates.push.services.mozilla.com/wpush/v2/x', 'https://web.push.apple.com/x', 'https://wns2-by3p.notify.windows.com/w/?token=x']) expect(pushHost(ok), ok).toBeTruthy();
    for (const bad of ['http://fcm.googleapis.com/x', 'https://fcm.googleapis.com.evil.example/x', 'https://evilpush.apple.com/x', 'https://fcm.googleapis.com:8443/x', 'https://u:p@web.push.apple.com/x', 'https://example.com/push.apple.com', 'https://10.0.0.1/', 'nonsense', undefined]) expect(pushHost(bad), String(bad)).toBeNull();
    const fetchFn = vi.fn();
    expect(await sendPush(pushKeys(env), { ...sub(1), endpoint: 'https://example.com/x' }, {}, { site: 'https://x.example', ttlS: 1, fetchFn })).toBe('gone');
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it('reads the push service’s answer', async () => {
    const pair = await webcrypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
    const to = { endpoint: 'https://web.push.apple.com/x', p256dh: Buffer.from(await webcrypto.subtle.exportKey('raw', pair.publicKey)).toString('base64url'), auth: 'BTBZMqHH6r4Tts7J_aSIgg' };
    const answer = (status) => sendPush(pushKeys(env), to, { m: M, s: [] }, { site: 'https://x.example', ttlS: 60, fetchFn: async () => new Response(null, { status }) });
    expect(await Promise.all([201, 404, 410, 429, 503, 403].map(answer))).toEqual(['sent', 'gone', 'gone', 'later', 'later', 'refused']);
    expect(await sendPush(pushKeys(env), to, {}, { site: 'https://x.example', ttlS: 60, fetchFn: async () => { throw new Error('no network'); } })).toBe('later');
  });

  it('a subscription whose key cannot be used counts as gone, without asking the push service', async () => {
    const fetchFn = vi.fn(async () => new Response(null, { status: 201 })), odd = { ...sub(1), p256dh: 'B' + 'a'.repeat(86) };
    expect([await usableKey(sub(1)), await usableKey(odd)]).toEqual([true, false]);
    expect(await sendPush(pushKeys(env), odd, {}, { site: 'https://x.example', ttlS: 1, fetchFn })).toBe('gone');
    expect(fetchFn).not.toHaveBeenCalled();
    expect(await sendPush(pushKeys(env), sub(1), {}, { site: 'https://x.example', ttlS: 1, fetchFn })).toBe('sent');
  });

  it('a malformed or missing key counts as none', () => {
    for (const v of [undefined, '', 'x', env.VAPID_KEYS.split('.')[0]]) expect(pushKeys({ VAPID_KEYS: v })).toBeNull();
  });
});

describe('the request from the phone', () => {
  const body = (p = {}) => ({ sub: { endpoint: sub(1).endpoint, keys: { p256dh: sub(1).p256dh, auth: sub(1).auth } }, ids: ['jay-peak'], cm: 15, ...p });
  it('takes only what it needs, checked', () => {
    expect(cleanFollow(body())).toEqual({ sub: sub(1), ids: ['jay-peak'], cm: 15, cms: {} });
    expect(cleanFollow(body({ cms: { 'jay-peak': 30 } })).cms).toEqual({ 'jay-peak': 30 });
    for (const cms of [{ 'jay-peak': 3 }, { stowe: 30 }]) expect(cleanFollow(body({ cms })), JSON.stringify(cms)).toBeNull();
    expect(cleanSub({ endpoint: 'https://example.com', keys: {} })).toBeNull();
    for (const p of [{ ids: [] }, { ids: ['../x'] }, { ids: Array.from({ length: 11 }, (_, i) => 'm' + i + 'x') }, { ids: [7] }, { cm: 3 }, { cm: '15' }, { sub: null }]) expect(cleanFollow(body(p)), JSON.stringify(p)).toBeNull();
    expect(cleanFollow(null)).toBeNull();
  });

  it('the routes: hidden without the key, refused signed out or for an unknown mountain', async () => {
    const a = store(env), catalog = { fields: ['id', 'lat', 'lon', 'baseLat', 'baseLon', 'top', 'base', 'tz'], rows: [['jay-peak', 44.9, -72.5, 44.9, -72.5, 1200, 550, 0]], tz: ['America/New_York'] };
    const full = { ...env, ACCOUNTS: { idFromName: (n) => n, get: () => a }, ASSETS: { fetch: async () => new Response(JSON.stringify(catalog)) } };
    const ask = async (path, b, session, e = full) => {
      const headers = { 'content-type': 'application/json', origin: 'https://x.example', ...(session ? { cookie: `sw_session=${session}` } : {}) };
      const r = await worker.fetch(new Request(`https://x.example${path}`, b ? { method: 'POST', headers, body: JSON.stringify(b) } : { headers }), e, { waitUntil: () => {} });
      return [r.status, await r.json()];
    };
    expect((await ask('/api/config', null, null))[1].push).toBe(env.VAPID_KEYS.split('.')[0]);
    expect((await ask('/api/config', null, null, { ...full, VAPID_KEYS: undefined }))[1].push).toBeNull();
    expect((await ask('/api/powder', body(), null, { ...full, VAPID_KEYS: undefined }))[0]).toBe(503);
    expect((await ask('/api/powder', body()))[0]).toBe(401);
    const s = await skier(a, 'one');
    expect((await ask('/api/powder', body({ ids: ['no-such-hill'] }), s.session))[0]).toBe(400);
    expect(await ask('/api/powder', body(), s.session)).toEqual([200, { ok: true }]);
    expect(a.count('powder')).toBe(1);
    expect(a.powderFollowed()[0].tz).toBe('America/New_York');
    expect((await ask('/api/powder', body({ sub: { endpoint: sub(2).endpoint, keys: { p256dh: 'B' + 'a'.repeat(86), auth: sub(2).auth } } }), s.session))[0]).toBe(400);
    for (let i = 1; i < POWDER_SAVES_PER_HOUR; i++) await ask('/api/powder', body({ cm: i % 2 ? 10 : 20 }), s.session);
    expect((await ask('/api/powder', body({ cm: 30 }), s.session))[0]).toBe(429);
    expect((await ask('/api/powder/off', {}, s.session))[0]).toBe(200);
    expect(a.count('powder')).toBe(0);
  });
});
