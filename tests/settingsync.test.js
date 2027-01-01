// Settings that follow the account (#488): which keys and values are kept (src/settingsync.js), the account's record
// on the server (worker/stores.js `Accounts`, on a real SQLite database), the /api/settings routes, newest wins, and
// the phone's side (save on change while signed in, take the account's on sign-in, nothing sent while signed out).
import { describe, it, expect, vi } from 'vitest';
import { createRequire } from 'node:module';
import { cleanSettings, cleanRecord, decide, createSettingSync, SETTING_KEYS, SETTINGS_MAX_BYTES, LANGS } from '../src/settingsync.js';

vi.mock('cloudflare:workers', () => ({ DurableObject: class { constructor(ctx, env) { this.ctx = ctx; this.env = env; } } }));
vi.mock('./static/manifest.js', () => ({ FILES: {} }));
vi.mock('../worker/static/manifest.js', () => ({ FILES: {} }));   // the same file once a build has written it
const { Accounts } = await import('../worker/stores.js');
const worker = (await import('../worker/index.js')).default;
const { DatabaseSync } = createRequire(import.meta.url)('node:sqlite');

function fakeSql() {
  const db = new DatabaseSync(':memory:');
  return {
    exec(q, ...args) {
      if (!args.length && (q.match(/;/g) || []).length > 1) { db.exec(q); return []; }
      const st = db.prepare(q);
      return /^\s*(SELECT|PRAGMA)/i.test(q) ? st.all(...args) : (st.run(...args), []);
    },
  };
}
const store = () => new Accounts({ storage: { sql: fakeSql() } }, {});
const UA = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Mobile/15E148';
const T = Date.UTC(2026, 11, 15);

describe('what may follow the account', () => {
  it('keeps known keys with valid values and drops everything else', () => {
    const v = cleanSettings({
      profile: { id: 'member-7', name: '  Sam\u0007 ', avatar: 'girl-board~k1h2t3', color: '#0A84FF', email: 'x@y.z' },
      lang: 'fr', units: 'metric', theme: 'light', maxDiff: 2, uphill: 'high', voice: true, smoothEdges: null, landscape: false,
      contrib: T, contribW: false, contribAsked: T,
      // not allowed: unknown keys, saved days, positions, tokens, bad values
      sessions: [{ id: 1 }], lastResort: 'jay-peak', group: { code: 'ABC123' }, installId: 'x', session: 'tok',
      favorites: ['a'], crumbsOn: true, testMode: true,
    });
    expect(v).toEqual({
      profile: { name: 'Sam', avatar: 'girl-board~k1h2t3', color: '#0a84ff' },
      lang: 'fr', units: 'metric', theme: 'light', maxDiff: 2, uphill: 'high', voice: true, smoothEdges: null, landscape: false,
      contrib: T, contribW: false, contribAsked: T,
    });
    expect(cleanSettings({ lang: 'xx', units: 'furlongs', maxDiff: 9, voice: 'yes', contrib: true, contribW: 5, profile: { avatar: '<script>', color: 'red' } })).toEqual({});
    expect(cleanSettings(null)).toEqual({});
    // the start screen's filters follow the account, cleaned; a long region list stays on the phone (#544)
    const sf = { fav: false, downloaded: true, checked: false, region: ['c:USA'], pass: 'ikon', vmin: 500, sort: 'runs' };
    expect(cleanSettings({ startFilters: { ...sf, q: 'stowe', extra: 1 } })).toEqual({ startFilters: sf });
    expect(cleanSettings({ startFilters: 'x' })).toEqual({});
    const many = Array.from({ length: 30 }, (_, i) => `s:State number ${i}|Country`);
    expect(cleanSettings({ startFilters: { ...sf, region: many } }).startFilters.region).toEqual([]);
    expect(cleanSettings([1, 2])).toEqual({});
    expect(cleanSettings({ profile: { name: 'x'.repeat(50) } }).profile.name).toHaveLength(20);
  });

  it('never keeps the member number, saved days or location', () => {
    expect(SETTING_KEYS).not.toContain('sessions');
    expect(SETTING_KEYS).not.toContain('group');
    expect(SETTING_KEYS).not.toContain('crumbsOn');
    expect(SETTING_KEYS).not.toContain('installId');
    expect(cleanSettings({ profile: { id: 'abc', name: 'A' } }).profile).toEqual({ name: 'A' });
  });

  it('knows the same languages as the app', async () => {
    const i18n = await import('../src/i18n.js');
    expect(LANGS).toEqual(i18n.LANGS.map((l) => l[0]));
  });

  it('a record is bounded, and a time ahead of the server is cut back', () => {
    expect(cleanRecord({ at: T + 1e6, v: { lang: 'de' } }, T)).toEqual({ at: T, v: { lang: 'de' } });
    expect(cleanRecord({ v: { lang: 'de' } }, T)).toBeNull();
    expect(cleanRecord('x', T)).toBeNull();
    // the largest valid record still fits
    const big = cleanRecord({ at: T, v: Object.fromEntries(SETTING_KEYS.map((k) => [k, k === 'profile' ? { name: 'x'.repeat(20), avatar: 'girl-board~' + 'k1'.repeat(24), color: '#ffffff' }
      : k === 'startFilters' ? { fav: true, downloaded: true, checked: true, region: Array.from({ length: 13 }, (_, i) => `s:State ${i}|USA`), pass: 'mountain-collective', vmin: 1219.2, sort: 'suggested' }
        : undefined])) }, T);
    expect(JSON.stringify(big.v).length).toBeLessThan(SETTINGS_MAX_BYTES);
  });

  it('newest wins', () => {
    expect(decide(0, null)).toBe('push');
    expect(decide(5, null)).toBe('push');
    expect(decide(0, { at: 3 })).toBe('pull');
    expect(decide(2, { at: 3 })).toBe('pull');
    expect(decide(4, { at: 3 })).toBe('push');
    expect(decide(3, { at: 3 })).toBe('same');
  });
});

describe('the account record on the server', () => {
  it('is saved, read back, refused when older, and deleted with the account', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA);
    expect(await a.getSettings(s.session)).toEqual({ settings: null });
    expect(await a.putSettings(s.session, { at: T, v: { lang: 'it', bogus: 1 } })).toEqual({ ok: true, at: T });
    expect(await a.getSettings(s.session)).toEqual({ settings: { at: T, v: { lang: 'it' } } });
    // an older record (a phone that was offline) does not overwrite it: the phone is given the newer one
    expect(await a.putSettings(s.session, { at: T - 1000, v: { lang: 'de' } })).toEqual({ newer: { at: T, v: { lang: 'it' } } });
    expect(await a.putSettings(s.session, { at: T + 1000, v: { lang: 'de' } })).toEqual({ ok: true, at: T + 1000 });
    expect(await a.putSettings(s.session, { nope: 1 })).toEqual({ error: 'invalid' });
    // the record is the account's: another account does not see it
    const other = await a.openSession('friend@example.com', UA);
    expect(await a.getSettings(other.session)).toEqual({ settings: null });
    // signed out
    expect(await a.getSettings('0'.repeat(64))).toBeNull();
    expect(await a.putSettings('0'.repeat(64), { at: T, v: {} })).toBeNull();
    // never an email or a token in it
    expect(JSON.stringify(a.rows('SELECT * FROM settings'))).not.toMatch(/example\.com|session/);
    await a.deleteAccount(s.session);
    expect(a.rows('SELECT * FROM settings WHERE account = ?', s.account)).toEqual([]);
  });
});

describe('/api/settings', () => {
  const env = (a) => ({ ACCOUNTS: { idFromName: (n) => n, get: () => a } });
  const call = (a, init = {}, cookie) => worker.fetch(new Request('https://app.test/api/settings', { ...init, headers: { ...(init.headers || {}), ...(cookie ? { cookie: `sw_session=${cookie}` } : {}) } }), env(a), { waitUntil: () => {} });

  it('signed out: 401, and nothing stored', async () => {
    const a = store();
    expect((await call(a)).status).toBe(401);
    expect((await call(a, { method: 'POST', body: JSON.stringify({ at: T, v: { lang: 'fr' } }) })).status).toBe(401);
    expect(a.rows('SELECT * FROM settings')).toEqual([]);
  });

  it('signed in: saves and reads back; too big or broken is refused', async () => {
    const a = store();
    const s = await a.openSession('ski@example.com', UA);
    const put = await call(a, { method: 'POST', body: JSON.stringify({ at: T, v: { units: 'metric' } }) }, s.session);
    expect(put.status).toBe(200);
    const got = await (await call(a, {}, s.session)).json();
    expect(got.settings.v).toEqual({ units: 'metric' });
    expect((await call(a, {}, s.session)).headers.get('cache-control')).toBe('no-store');
    expect((await call(a, { method: 'POST', body: JSON.stringify({ at: T + 1, v: { x: 'y'.repeat(4000) } }) }, s.session)).status).toBe(400);
    expect((await call(a, { method: 'POST', body: '{broken' }, s.session)).status).toBe(400);
    expect((await call(a, { method: 'POST', body: JSON.stringify({ at: T, v: {} }), headers: { origin: 'https://evil.test' } }, s.session)).status).toBe(403);
  });
});

/** src/store.js's prefs over a plain object, with its change hook. */
function fakePrefs(init = {}) {
  const m = { ...init };
  const p = {
    get: (k, f) => (k in m ? JSON.parse(JSON.stringify(m[k])) : f),
    set: (k, v) => { const before = JSON.stringify(m[k]); m[k] = v; if (before !== JSON.stringify(v)) p.onChange?.(k); },
    m,
  };
  return p;
}

describe('the phone side', () => {
  function phone({ prefs = fakePrefs(), server = { rec: null }, signedIn = true, age = true, clock } = {}) {
    let t = clock ?? T;
    const sent = [], applied = [];
    const api = {
      get: async () => (signedIn ? server.rec : undefined),
      put: async (rec) => {
        sent.push(rec);
        if (server.rec && server.rec.at > rec.at) return { newer: server.rec };
        server.rec = cleanRecord(rec, Infinity); return { ok: true };
      },
    };
    const sync = createSettingSync({ prefs, api, signedIn: () => signedIn, apply: (k) => applied.push(k), ageOk: () => age, delay: 0, now: () => t });
    prefs.onChange = (k) => sync.changed(k);
    return { sync, prefs, server, sent, applied, tick: (ms) => { t += ms; }, setSignedIn: (v) => { signedIn = v; } };
  }
  const wait = () => new Promise((r) => setTimeout(r, 5));

  it('signed in, a change is sent to the account', async () => {
    const p = phone();
    p.prefs.set('units', 'metric');
    await wait();
    expect(p.sent).toHaveLength(1);
    expect(p.server.rec).toEqual({ at: T, v: { units: 'metric' } });
  });

  it('signed out, nothing is sent; only the time of the change is noted', async () => {
    const p = phone({ signedIn: false });
    p.prefs.set('units', 'metric');
    await wait();
    expect(p.sent).toEqual([]);
    expect(p.prefs.m.settingsAt).toBe(T);
    expect(await p.sync.sync()).toBe('off');
  });

  it('keys that do not follow the account are never sent', async () => {
    const p = phone();
    p.prefs.set('lastResort', 'jay-peak'); p.prefs.set('crumbsOn', true); p.prefs.set('group', { code: 'X' });
    await wait();
    expect(p.sent).toEqual([]);
  });

  it('a new phone takes the account settings on sign-in; its member number stays its own', async () => {
    const server = { rec: { at: T - 5000, v: { lang: 'ja', profile: { name: 'Kim', avatar: 'girl-ski', color: '#ff3b30' } } } };
    const p = phone({ server, prefs: fakePrefs({ profile: { id: 'own-id', name: '', avatar: 'boy-ski', color: '#0a84ff' } }) });
    expect(await p.sync.sync()).toBe('pull');
    expect(p.prefs.m.lang).toBe('ja');
    expect(p.prefs.m.profile).toEqual({ id: 'own-id', name: 'Kim', avatar: 'girl-ski', color: '#ff3b30' });
    expect(p.applied).toEqual([['profile', 'lang']]);
    expect(p.sent).toEqual([]);   // taking the account's values sends nothing back
    expect(p.prefs.m.settingsAt).toBe(T - 5000);
  });

  it('a phone changed later wins over the account, and the first sign-in gives the account this phone\'s settings', async () => {
    const p = phone({ server: { rec: { at: T - 5000, v: { units: 'imperial' } } }, prefs: fakePrefs({ units: 'metric', settingsAt: T - 10 }) });
    expect(await p.sync.sync()).toBe('push');
    expect(p.server.rec.v.units).toBe('metric');
    const fresh = phone({ prefs: fakePrefs({ theme: 'light' }) });
    expect(await fresh.sync.sync()).toBe('push');
    expect(fresh.server.rec.v).toEqual({ theme: 'light' });
  });

  it('when another phone saved something newer meanwhile, this phone takes it', async () => {
    const server = { rec: null };
    const p = phone({ server, clock: T });
    server.rec = { at: T + 60000, v: { units: 'metric' } };
    p.prefs.set('theme', 'light');
    await wait();
    expect(p.prefs.m.units).toBe('metric');
    expect(p.prefs.m.settingsAt).toBe(T + 60000);
  });

  it('opt-ins are never switched on where the age check has not passed; "off" always is', async () => {
    const server = { rec: { at: T, v: { contrib: T - 1, contribW: T - 1, units: 'metric' } } };
    const p = phone({ server, age: false });
    await p.sync.sync();
    expect(p.prefs.m.contrib).toBeUndefined();
    expect(p.prefs.m.contribW).toBeUndefined();
    expect(p.prefs.m.units).toBe('metric');
    const off = phone({ server: { rec: { at: T, v: { contrib: null, contribW: false } } }, age: false, prefs: fakePrefs({ contrib: T - 9, contribW: T - 9 }) });
    await off.sync.sync();
    expect(off.prefs.m.contrib).toBeNull();
    expect(off.prefs.m.contribW).toBe(false);
  });

  it('nothing is ever switched on that the skier did not switch on', () => {
    // a fresh account record holds only what a phone stored; the opt-ins are null/false unless set
    expect(cleanSettings({ contrib: true, contribW: true })).toEqual({});
  });
});
