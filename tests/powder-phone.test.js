// Powder alerts on the phone (issue #1020): the choices and the line in the app (src/powderalerts.js), and the service
// worker that shows a notification (public/sw.js).
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { createPowder, WORDS_CACHE, WORDS_KEY } from '../src/powderalerts.js';

const NOW = Date.UTC(2027, 0, 10, 23, 5);
const JAY = { id: 'jay-peak', name: 'Jay Peak', tz: 'America/New_York' }, ZER = { id: 'zermatt', name: 'Zermatt', tz: 'Europe/Zurich' };
const weather = (snow, at = NOW) => ({ at, summit: { hourly: { time: Array.from({ length: 72 }, (_, i) => new Date(Date.UTC(2027, 0, 10, i)).toISOString().slice(0, 16)), snowfall: Array(72).fill(snow) } } });

function phone(over = {}) {
  const kept = new Map(), shown = [];
  const ctx = {
    prefs: { get: (k, d) => (kept.has(k) ? JSON.parse(kept.get(k)) : d), set: (k, v) => kept.set(k, JSON.stringify(v)) },
    units: () => 'metric', pass: () => true, signedIn: () => true, known: () => true, pushKey: () => null, supported: () => true,
    post: vi.fn(async () => ({ ok: true })), list: () => [JAY, ZER], load: vi.fn(async () => ({ weather: weather(1), history: null })), free: () => true, show: (a) => shown.push(a), changed: vi.fn(), ...over,
  };
  return { p: createPowder(ctx), ctx, shown, kept };
}
afterEach(() => vi.unstubAllGlobals());

describe('the line in the app', () => {
  it('is off with nothing picked until the skier switches it on', async () => {
    const { p, ctx, shown } = phone();
    expect(p.state()).toEqual({ on: false, push: false, cm: 15, cms: {}, ids: [] });
    await p.check(NOW);
    p.setOn(true);
    expect(p.state().ids).toEqual([]);
    await p.check(NOW);
    expect(ctx.load).not.toHaveBeenCalled();
    expect(shown).toEqual([]);
  });

  it('shows what is news once, and sends nothing to the server', async () => {
    const { p, ctx, shown } = phone();
    p.setOn(true); p.follow('jay-peak', true);
    await p.check(NOW);
    expect(shown).toEqual([[{ id: 'jay-peak', name: 'Jay Peak', cm: 24, today: false }]]);
    await p.check(NOW + 4 * 3600e3);
    p.setAmount(10);
    await p.check(NOW + 4 * 3600e3);
    expect(shown).toHaveLength(1);
    expect(ctx.post).not.toHaveBeenCalled();
  });

  it('each mountain can have its own amount; the one for all clears them', async () => {
    const { p, shown } = phone();
    p.setOn(true); p.follow('jay-peak', true); p.follow('zermatt', true);
    p.setAmount(30, 'zermatt');
    expect(p.state()).toMatchObject({ cm: 15, cms: { zermatt: 30 } });
    expect([p.amountOf('jay-peak'), p.amountOf('zermatt')]).toEqual([15, 30]);
    await p.check(NOW);
    expect(shown[0].map((a) => a.id)).toEqual(['jay-peak']);   // 24 cm at both
    p.setAmount(20);
    expect(p.state().cms).toEqual({});
  });

  it('the bell switches the alerts on for its mountain alone', () => {
    const { p } = phone();
    p.setOn(true); p.follow('jay-peak', true); p.setOn(false);
    expect(p.follows('jay-peak')).toBe(false);
    p.bell('zermatt', true);
    expect(p.state()).toMatchObject({ on: true, ids: ['zermatt'] });
    p.bell('jay-peak', true); p.bell('zermatt', false);
    expect([p.follows('jay-peak'), p.follows('zermatt')]).toEqual([true, false]);
  });

  it('is silent without a pass, over another screen, for an old saved forecast and with no forecast', async () => {
    for (const over of [{ pass: () => false }, { free: () => false }, { load: async () => ({ weather: weather(1, NOW - 13 * 3600e3) }) },
      { load: async () => ({ weather: { ...weather(1), ageHours: 20 } }) }, { load: async () => { throw new Error('offline'); } }, { load: async () => ({ weather: weather(null) }) }]) {
      const { p, shown } = phone(over);
      p.setOn(true); p.follow('jay-peak', true);
      await p.check(NOW);
      expect(shown).toEqual([]);
    }
  });

  it('not told is not remembered: leaving the start screen while it loads keeps it for next time', async () => {
    let free = true;
    const { p, shown } = phone({ free: () => free, load: async () => { free = false; return { weather: weather(1) }; } });
    p.setOn(true); p.follow('jay-peak', true);
    await p.check(NOW);
    expect(shown).toEqual([]);
    free = true;
    await p.check(NOW).catch(() => {});
    expect(shown).toHaveLength(0);   // load() left the screen again
  });

  it('no forecast loaded is no check: it looks again as soon as the signal is back', async () => {
    let online = false;
    const { p, shown } = phone({ load: async () => { if (!online) throw new Error('offline'); return { weather: weather(1) }; } });
    p.setOn(true); p.follow('jay-peak', true);
    await p.check(NOW);
    online = true;
    await p.check(NOW + 60e3);
    expect(shown).toHaveLength(1);
  });

  it('a mountain taken off the Forecast list is not followed', () => {
    let list = [JAY, ZER];
    const { p } = phone({ list: () => list });
    p.follow('jay-peak', true); p.follow('zermatt', true);
    list = [ZER];
    expect(p.state().ids).toEqual(['zermatt']);
  });

  it('takes 10 mountains', () => {
    const many = Array.from({ length: 11 }, (_, i) => ({ id: 'm' + i, name: 'M' }));
    const { p } = phone({ list: () => many });
    expect(many.map((r) => p.follow(r.id, true))).toEqual([...Array(10).fill(true), false]);
  });
});

describe('the evening notification', () => {
  function browser(permission = 'granted') {
    const sub = { options: {}, unsubscribe: vi.fn(async () => true), toJSON: () => ({ endpoint: 'https://web.push.apple.com/x', keys: {} }) };
    let current = null;
    const pushManager = { getSubscription: async () => current, subscribe: vi.fn(async (o) => { sub.options = { applicationServerKey: o.applicationServerKey.buffer }; current = sub; return sub; }) };
    const words = new Map(), ask = vi.fn(async () => permission);
    vi.stubGlobal('navigator', { serviceWorker: { ready: Promise.resolve({ pushManager }), getRegistration: async () => ({ pushManager }) } });
    vi.stubGlobal('Notification', { requestPermission: ask, permission });
    vi.stubGlobal('caches', { open: async (n) => ({ put: async (k, r) => words.set(`${n}${k}`, await r.json()) }), delete: async () => words.clear() });
    return { sub, pushManager, words, ask };
  }
  const key = () => 'B' + 'A'.repeat(86);

  it('asks for the permission only when switched on, and only signed in with a mountain picked', async () => {
    const b = browser();
    const { p, ctx } = phone({ pushKey: key });
    p.setOn(true);
    expect(await p.setPush(true)).toBe('no_mountain');
    p.follow('jay-peak', true);
    expect(await phone({ pushKey: key, signedIn: () => false }).p.setPush(true)).toBe('sign_in');
    expect(b.ask).not.toHaveBeenCalled();
    expect(await p.setPush(true)).toBe('');
    expect(ctx.post).toHaveBeenLastCalledWith('/api/powder', { sub: b.sub.toJSON(), ids: ['jay-peak'], cm: 15 });
    expect(b.words.get(WORDS_CACHE + WORDS_KEY)).toMatchObject({ units: 'metric', names: { 'jay-peak': 'Jay Peak' }, zones: { 'jay-peak': 'America/New_York' }, today: '{0}: about {1} of new snow by this morning' });
    expect(p.state().push).toBe(true);
    await p.check(NOW);
    expect(ctx.load).not.toHaveBeenCalled();   // told by the notification, not twice
  });

  it('refused, or the server says no: stays off', async () => {
    browser('denied');
    const a = phone({ pushKey: key });
    a.p.setOn(true); a.p.follow('jay-peak', true);
    expect(await a.p.setPush(true)).toBe('denied');
    browser();
    const c = phone({ pushKey: key, post: async () => ({ ok: false }) });
    c.p.setOn(true); c.p.follow('jay-peak', true);
    expect(await c.p.setPush(true)).toBe('failed');
    expect([a.p.state().push, c.p.state().push]).toEqual([false, false]);
  });

  it('switching off, or being signed out, takes it back everywhere', async () => {
    for (const end of [(x) => x.p.setPush(false), async (x) => { x.ctx.signedIn = () => false; await x.p.sync(); }]) {
      const b = browser(), x = phone({ pushKey: key });
      x.p.setOn(true); x.p.follow('jay-peak', true);
      await x.p.setPush(true);
      await end(x);
      expect(x.p.state().push).toBe(false);
      expect(x.ctx.post).toHaveBeenLastCalledWith('/api/powder/off');
      expect(b.sub.unsubscribe).toHaveBeenCalled();
      expect(b.words.size).toBe(0);
    }
  });

  it('without a pass the server’s record goes, once, and the choice waits for the next pass', async () => {
    browser();
    let pass = true;
    const { p, ctx } = phone({ pushKey: key, pass: () => pass });
    p.setOn(true); p.follow('jay-peak', true);
    await p.setPush(true);
    pass = false;
    await p.sync(); await p.sync();
    expect(ctx.post.mock.calls.map((c) => c[0])).toEqual(['/api/powder', '/api/powder/off']);
    expect(p.state()).toMatchObject({ on: true, push: true, ids: ['jay-peak'] });
    pass = true;
    await p.sync();
    expect(ctx.post.mock.calls.at(-1)[0]).toBe('/api/powder');
  });

  it('switched off without signal: the server is asked again until it has answered', async () => {
    browser();
    let answer = async () => ({ ok: true });
    const { p, ctx } = phone({ pushKey: key, post: vi.fn(() => answer()) });
    p.setOn(true); p.follow('jay-peak', true);
    await p.setPush(true);
    answer = async () => { throw new Error('offline'); };
    await p.setPush(false);
    answer = async () => ({ ok: false });
    await p.sync();
    answer = async () => ({ ok: true });
    await p.sync(); await p.sync();
    expect(ctx.post.mock.calls.map((c) => c[0])).toEqual(['/api/powder', '/api/powder/off', '/api/powder/off', '/api/powder/off']);
    expect(p.state().push).toBe(false);
  });

  it('without the server’s key, or where the browser cannot, it is not offered', () => {
    expect(phone().p.offered()).toBe(false);
    expect(phone({ pushKey: key, supported: () => false }).p.offered()).toBe(false);
    expect(phone({ pushKey: key }).p.offered()).toBe(true);
  });
});

describe('the service worker', () => {
  function sw(words) {
    const handlers = {}, showing = [];
    const win = { url: 'https://app.test/', focus: vi.fn(async () => {}), postMessage: vi.fn() };
    const self = {
      addEventListener: (t, f) => { handlers[t] = f; }, wins: [win],
      registration: { getNotifications: async ({ tag }) => showing.filter((n) => n.tag === tag), showNotification: async (title, o) => { await new Promise((r) => setTimeout(r, 1)); const i = showing.findIndex((n) => n.tag === o.tag); if (i >= 0) showing.splice(i, 1); showing.push({ title, ...o }); } },
      clients: { matchAll: async () => self.wins, openWindow: vi.fn(async () => {}) },
    };
    const caches = { open: async (n) => ({ match: async (k) => (words && n === WORDS_CACHE && k === WORDS_KEY ? new Response(JSON.stringify(words)) : undefined) }) };
    new Function('self', 'caches', 'fetch', 'location', readFileSync('public/sw.js', 'utf8'))(self, caches, null, { origin: 'https://app.test' });
    const fire = async (type, e) => { let p; handlers[type]({ ...e, waitUntil: (x) => { p = x; } }); await p; };
    return { showing, self, win, push: (d) => fire('push', { data: d === undefined ? null : { json: () => JSON.parse(d) } }), tap: () => fire('notificationclick', { notification: { close() {} } }) };
  }
  const de = { title: 'Pulverschnee', line: '{0}: etwa {1} Neuschnee', other: 'Ein Berg', units: 'imperial', names: { 'jay-peak': 'Jay $& Peak' } };

  it('words the message in the app’s language and joins the mountains of one evening', async () => {
    const x = sw(de);
    await x.push(JSON.stringify({ m: '2027-01-11', s: [['jay-peak', 25]] }));
    await x.push(JSON.stringify({ m: '2027-01-11', s: [['stowe', 50.8]] }));
    expect(x.showing).toHaveLength(1);
    expect(x.showing[0]).toMatchObject({ title: 'Pulverschnee', body: 'Jay $& Peak: etwa 9.8 in Neuschnee\nEin Berg: etwa 20 in Neuschnee' });
  });
  it('two messages at the same moment both stay', async () => {
    const x = sw(de);
    await Promise.all([['jay-peak', 25], ['stowe', 50.8]].map((s) => x.push(JSON.stringify({ m: '2027-01-11', s: [s] }))));
    expect(x.showing).toHaveLength(1);
    expect(x.showing[0].body.split('\n')).toHaveLength(2);
  });
  it('a phone switched on in the morning hears about this morning, by the mountain’s own date', async () => {
    const words = { ...de, today: '{0}: heute früh {1}', zones: { 'jay-peak': 'America/New_York', zermatt: 'Europe/Zurich' } }, x = sw(words);
    vi.useFakeTimers({ now: Date.UTC(2027, 0, 11, 1), toFake: ['Date'] });   // 20:00 on the 10th in Vermont, 2:00 on the 11th in Zermatt
    await x.push(JSON.stringify({ m: '2027-01-11', s: [['jay-peak', 25], ['zermatt', 25]] }));
    vi.useRealTimers();
    expect(x.showing[0].body).toBe('Jay $& Peak: etwa 9.8 in Neuschnee\nEin Berg: heute früh 9.8 in');
  });
  it('always shows something, also without its words or with a message it cannot read', async () => {
    const x = sw(null);
    await x.push(undefined);
    await x.push('not json');
    await x.push(JSON.stringify({ m: '2999-01-11', s: [['stowe', 20]] }));
    expect(x.showing.map((n) => n.body)).toEqual(['A mountain you follow', 'A mountain you follow: about 20 cm of new snow by tomorrow morning']);
  });
  it('a tap opens the Forecast: in the open app, or by starting it', async () => {
    const x = sw(null);
    await x.tap();
    expect(x.win.postMessage).toHaveBeenCalledWith('weski:forecast');
    x.self.wins = ['legal/privacy', 'studio/', 'about', 'mountains/jay-peak'].map((p) => ({ url: `https://app.test/${p}`, focus: vi.fn(), postMessage: vi.fn() }));
    await x.tap();
    expect(x.self.wins.every((w) => !w.focus.mock.calls.length)).toBe(true);
    expect(x.self.clients.openWindow).toHaveBeenCalledWith('/?open=forecast');
  });
});
