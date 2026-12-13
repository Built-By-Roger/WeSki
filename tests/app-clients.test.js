// The phone-side helpers that had no tests (#322): the group connection (src/group.js), the location source
// (src/location.js), on-device storage (src/store.js) and panel dragging (src/drag.js). Browser objects are stand-ins.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createGroup, GroupClient } from '../src/group.js';
import { Locator } from '../src/location.js';
import { sessions, kv, prefs, persist } from '../src/store.js';
import { dragPanel, dragStops } from '../src/drag.js';

function events() {
  const on = {};
  return {
    on,
    addEventListener: (k, f) => { (on[k] ||= []).push(f); },
    removeEventListener: (k, f) => { on[k] = (on[k] || []).filter((g) => g !== f); },
    fire: (k, e = {}) => (on[k] || []).forEach((f) => f(e)),
  };
}

describe('group connection (src/group.js)', () => {
  class FakeSocket {
    static all = [];
    constructor(url) { this.url = url; this.readyState = 0; this.sent = []; FakeSocket.all.push(this); }
    send(s) { this.sent.push(JSON.parse(s)); }
    open() { this.readyState = 1; this.onopen(); }
    close() { this.readyState = 3; this.onclose?.(); }
    receive(m) { this.onmessage({ data: typeof m === 'string' ? m : JSON.stringify(m) }); }
  }
  let doc, win;
  const last = () => FakeSocket.all[FakeSocket.all.length - 1];
  const handlers = () => {
    const seen = { status: [], ended: [], errors: [], states: [] };
    return { seen, status: (s) => seen.status.push(s), ended: (r, m) => seen.ended.push([r, m]), error: (m, c) => seen.errors.push([m, c]), state: (s) => seen.states.push(s) };
  };
  beforeEach(() => {
    vi.useFakeTimers();
    FakeSocket.all = [];
    doc = { ...events(), visibilityState: 'visible' };
    win = events();
    vi.stubGlobal('WebSocket', FakeSocket);
    vi.stubGlobal('document', doc);
    vi.stubGlobal('window', win);
    vi.stubGlobal('location', { protocol: 'https:', host: 'app.test' });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('creating a group returns its code; without a pass the error says joining is free; other failures ask to check the connection', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify({ code: 'ABC234' }))));
    expect(await createGroup()).toBe('ABC234');
    expect(fetch).toHaveBeenCalledWith('/api/groups', { method: 'POST' });
    fetch.mockResolvedValueOnce(new Response('{}', { status: 402 }));
    await expect(createGroup()).rejects.toMatchObject({ pass: true, message: expect.stringContaining('Joining a friend\'s group is free') });
    fetch.mockResolvedValueOnce(new Response('{}', { status: 500 }));
    await expect(createGroup()).rejects.toThrow('Check your connection');
    for (const status of [409, 429]) {
      fetch.mockResolvedValueOnce(new Response('{}', { status }));
      await expect(createGroup()).rejects.toThrow('You have made several groups already');
    }
  });

  it('connects to the group\'s address in capitals and says hello with the profile and the mountain', () => {
    const h = handlers();
    const g = new GroupClient('abc234', { id: 'member-0001', name: 'Ann' }, h, 'stowe');
    expect(last().url).toBe('wss://app.test/api/groups/ABC234/ws');
    expect(h.seen.status).toEqual(['connecting']);
    last().open();
    expect(last().sent).toEqual([{ t: 'hello', id: 'member-0001', name: 'Ann', resort: 'stowe', key: '' }, { t: 'share', on: false }]);
    expect(h.seen.status).toEqual(['connecting', 'online']);
    vi.advanceTimersByTime(25000);
    expect(last().sent.at(-1)).toEqual({ t: 'ping' });
    g.stop();
  });

  it('a position is sent only while sharing, and after a reconnect sharing and the newest position are sent again', () => {
    const g = new GroupClient('ABC234', { id: 'member-0001' }, handlers());
    last().open();
    g.sendPos({ x: 1, y: 2 });
    expect(last().sent.map((m) => m.t)).toEqual(['hello', 'share']);
    g.setSharing(true);
    g.sendPos({ x: 3, y: 4 });
    expect(last().sent.slice(2)).toEqual([{ t: 'share', on: true, clear: false }, { t: 'pos', x: 3, y: 4 }]);
    last().close();
    vi.advanceTimersByTime(1000);
    last().open();
    expect(last().sent).toEqual([{ t: 'hello', id: 'member-0001', resort: null, key: '' }, { t: 'share', on: true }, { t: 'pos', x: 3, y: 4 }]);
    g.stop();
  });

  it('rejoining without sharing tells the room so: it would otherwise go on showing the member as sharing', () => {
    const g = new GroupClient('ABC234', { id: 'member-0001' }, handlers());
    g.lastPos = { x: 3, y: 4 };
    last().open();
    expect(last().sent.slice(1)).toEqual([{ t: 'share', on: false }]);
    g.stop();
  });

  it('a choice made in another window of the same app is taken over, but only once the group has shown ours back', () => {
    const on = [], g = new GroupClient('ABC234', { id: 'member-0001' }, { ...handlers(), sharing: (x) => on.push(x) });
    const told = (sharing) => last().receive({ t: 'state', now: 0, members: [{ id: 'other-0002', sharing: !sharing }, { id: 'member-0001', sharing }] });
    last().open();
    g.setSharing(true);
    told(false);                                  // from before the group heard us
    expect([g.sharing, on]).toEqual([true, []]);
    told(true); told(false);
    expect([g.sharing, on]).toEqual([false, [false]]);
    const sent = last().sent.length;
    g.sendPos({ x: 1, y: 2 });
    expect(last().sent).toHaveLength(sent);       // nothing is said back: the other window already has
    g.stop();
  });

  it('a pause in another window wins over our older "on", whenever it is saved', () => {
    let saved = true;
    const on = [], g = new GroupClient('ABC234', { id: 'member-0001' }, { ...handlers(), sharing: (x) => on.push(x), saved: () => saved });
    const shares = () => last().sent.filter((m) => m.t === 'share').map((m) => m.on);
    const told = (sharing) => last().receive({ t: 'state', now: 0, members: [{ id: 'member-0001', sharing }] });
    g.setSharing(true);
    saved = false;                                // while our connection opens
    last().open();
    expect([g.sharing, on, shares()]).toEqual([false, [false], [false]]);
    told(true);                                   // an older "on" got there last
    vi.advanceTimersByTime(1000);
    expect([g.sharing, shares()]).toEqual([false, [false, false]]);
    told(true);                                   // switched on in the other window, its choice saved a moment later
    expect(shares()).toEqual([false, false]);

    saved = true; win.fire('storage', { key: 'weski:group' });
    vi.advanceTimersByTime(1000);
    expect([g.sharing, shares().includes(true), shares().slice(2).includes(false)]).toEqual([true, true, false]);
    saved = false; win.fire('storage', { key: 'weski:group' });      // while our "on" is on its way
    expect([g.sharing, shares().at(-1)]).toEqual([false, false]);
    g.stop();
    win.fire('storage', { key: 'weski:group' });
    expect(on).toEqual([false, true, false]);
  });

  it('a pause said twice does not stop us from hearing of a choice made in another window', () => {
    const on = [], g = new GroupClient('ABC234', { id: 'member-0001' }, { ...handlers(), sharing: (x) => on.push(x) });
    last().open();
    last().receive({ t: 'state', now: 0, members: [{ id: 'member-0001', sharing: false }] });
    g.setSharing(false);                          // the group already has this and stays silent
    last().receive({ t: 'state', now: 0, members: [{ id: 'member-0001', sharing: true }] });
    expect([g.sharing, on]).toEqual([true, [true]]);
    g.stop();
  });

  it('left in another window: coming back it says nothing to the group and stops', () => {
    const h = handlers(), g = new GroupClient('ABC234', { id: 'member-0001' }, { ...h, saved: () => 'left' });
    last().open();
    vi.advanceTimersByTime(60000);
    expect([last().sent, h.seen.ended, g.stopped, FakeSocket.all.length]).toEqual([[], [['left', undefined]], true, 1]);
  });

  it('left in another window just after coming back, or while connected: it leaves too, unless the group says it was closed', () => {
    for (const closed of [false, true]) {
      let saved = true;
      const h = handlers(), g = new GroupClient('ABC234', { id: 'member-0001' }, { ...h, saved: () => saved });
      last().open();
      saved = 'left'; win.fire('storage', { key: 'weski:group' });
      if (closed) last().receive({ t: 'closed' });
      vi.advanceTimersByTime(1000);
      last().receive({ t: 'error', code: 'not_joined', message: 'Join the group first' });
      expect(h.seen.errors).toEqual([]);
      expect(h.seen.ended).toEqual([[closed ? 'closed' : 'left', undefined]]);
      expect([last().sent.at(-1).t, g.stopped]).toEqual([closed ? 'share' : 'leave', true]);
    }
  });

  describe('told it is not in the group', () => {
    const start = (refused, left = 1) => {
      vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} });
      const h = handlers(), g = new GroupClient('ABC234', { id: 'member-0001' }, { ...h, saved: () => false });
      last().open();
      return { g, h, said: () => last().sent.map((m) => m.t), refuse: (r = refused) => last().receive({ t: 'error', code: 'not_joined', message: 'Join the group first', refused: r, left }) };
    };

    it('it goes in again once per connection, and says so when that has not worked within 10 seconds', () => {
      const { g, h, said, refuse } = start({ t: 'pos' });
      refuse(); refuse();
      expect([said(), h.seen.errors]).toEqual([['hello', 'share', 'hello', 'share'], []]);
      vi.advanceTimersByTime(10000);
      refuse();
      expect([said().length, h.seen.errors.length]).toEqual([4, 1]);
      last().close();
      vi.advanceTimersByTime(1000);
      last().open();
      refuse();
      last().receive({ t: 'state', now: 0, members: [{ id: 'member-0001', sharing: false }] });
      refuse();                                     // taken out again after the group had shown us in it
      expect([said().length, h.seen.errors.length]).toEqual([4, 2]);
      g.stop();
    });

    it('a refused block is sent again ahead of sharing; refused twice it is not sent a third time, and the person is told', () => {
      const { g, h, said, refuse } = start({ t: 'block', id: 'member-0002' });
      refuse();
      const again = last().sent.filter((m) => m.t === 'block');
      expect([said().slice(2), h.seen.errors]).toEqual([['hello', 'block', 'share'], []]);
      refuse(again[0]);
      expect([last().sent.filter((m) => m.t === 'block').length, h.seen.errors.length]).toEqual([1, 1]);
      g.stop();
    });

    it('it stays out, with the message, when "leave" was pressed after this window went in, or nobody says when', () => {
      for (const left of [Date.now() + 1, null]) {     // null: an older app or server
        const { g, h, said, refuse } = start({ t: 'pos' }, left ?? undefined);
        if (left === null) last().receive({ t: 'error', code: 'not_joined', message: 'Join the group first' }); else refuse();
        expect([said().length, h.seen.errors.length]).toEqual([2, 1]);
        g.stop();
      }
    });
  });

  it('a dropped connection says offline and tries again after 1, 2, 4 ... seconds, never waiting more than 15', () => {
    const h = handlers();
    const g = new GroupClient('ABC234', {}, h);
    const waits = [];
    for (let i = 0; i < 6; i++) {
      const before = FakeSocket.all.length;
      last().close();
      let waited = 0;
      while (FakeSocket.all.length === before) { vi.advanceTimersByTime(500); waited += 500; }
      waits.push(waited);
    }
    expect(waits).toEqual([1000, 2000, 4000, 8000, 15000, 15000]);
    expect(h.seen.status.filter((s) => s === 'offline')).toHaveLength(6);
    last().open();
    last().close();
    vi.advanceTimersByTime(1000);
    expect(FakeSocket.all).toHaveLength(8);
    g.stop();
  });

  it('a full, missing or removed group ends the connection for good; other errors are only shown', () => {
    const h = handlers();
    const g = new GroupClient('ABC234', {}, h);
    last().open();
    last().receive({ t: 'error', code: 'rate', message: 'Slow down' });
    expect(h.seen.errors).toEqual([['Slow down', 'rate']]);
    expect(h.seen.ended).toEqual([]);
    last().receive({ t: 'error', code: 'full', message: 'This group is full' });
    expect(h.seen.ended).toEqual([['full', 'This group is full']]);
    expect(g.stopped).toBe(true);
    vi.advanceTimersByTime(60000);
    expect(FakeSocket.all).toHaveLength(1);
  });

  it('a closed group ends the connection; leaving tells the room, closes the socket and never reconnects', () => {
    const h = handlers();
    new GroupClient('ABC234', {}, h);
    last().open();
    last().receive({ t: 'closed' });
    expect(h.seen.ended).toEqual([['closed', undefined]]);
    const g = new GroupClient('ABC234', {}, handlers());
    const ws = last();
    ws.open();
    g.leave();
    expect(ws.sent.at(-1)).toEqual({ t: 'leave', at: Date.now() });
    expect(ws.readyState).toBe(1);
    vi.advanceTimersByTime(150);
    expect(ws.readyState).toBe(3);
    vi.advanceTimersByTime(60000);
    expect(FakeSocket.all).toHaveLength(2);
    expect(doc.on.visibilitychange).toEqual([]);
    expect(win.on.online).toEqual([]);
  });

  it('the group state is passed on with the phone clock\'s difference from the server; unreadable messages are ignored', () => {
    vi.setSystemTime(10_000);
    const h = handlers();
    const g = new GroupClient('ABC234', {}, h);
    last().open();
    last().receive('{not json');
    last().receive({ t: 'state', now: 7_000, members: [] });
    expect(h.seen.states).toEqual([{ t: 'state', now: 7_000, members: [] }]);
    expect(g.skew).toBe(3_000);
    g.stop();
  });

  it('coming back to the app or back online reconnects at once when the connection was lost', () => {
    const g = new GroupClient('ABC234', {}, handlers());
    last().open();
    doc.fire('visibilitychange');
    expect(FakeSocket.all).toHaveLength(1);
    last().readyState = 3;
    win.fire('online');
    expect(FakeSocket.all).toHaveLength(2);
    g.stop();
  });

  it('nothing is sent while the socket is not open', () => {
    const g = new GroupClient('ABC234', {}, handlers());
    expect(g.report('m2', 'tracking', '')).toBe(false);
    expect(last().sent).toEqual([]);
    last().open();
    expect(g.report('m2', 'tracking', 'note')).toBe(true);
    expect(last().sent.at(-1)).toEqual({ t: 'report', id: 'm2', why: 'tracking', note: 'note' });
    g.stop();
  });
});

describe('location source (src/location.js)', () => {
  let gps;
  const geo = { toLatLon: (x, y) => [44 + y / 1e5, -72 + x / 1e5] };
  const make = () => { const fixes = [], errors = []; return { fixes, errors, loc: new Locator(geo, (f) => fixes.push(f), (e) => errors.push(e)) }; };
  beforeEach(() => {
    vi.useFakeTimers();
    gps = { watchPosition: vi.fn((ok, bad) => { gps.ok = ok; gps.bad = bad; return 7; }), clearWatch: vi.fn() };
    vi.stubGlobal('navigator', { geolocation: gps });
  });
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });

  it('says so on a browser without location', () => {
    vi.stubGlobal('navigator', {});
    const { loc, errors } = make();
    loc.start();
    expect(errors).toEqual(['This browser has no location support.']);
    expect(loc.active).toBe(false);
  });

  it('passes on GPS fixes; the heading is used only when moving, in radians, and a missing height is NaN', () => {
    const { loc, fixes } = make();
    loc.start();
    expect(gps.watchPosition).toHaveBeenCalledWith(expect.any(Function), expect.any(Function), { enableHighAccuracy: true, maximumAge: 2000, timeout: 30000 });
    loc.start();
    expect(gps.watchPosition).toHaveBeenCalledTimes(1);
    gps.ok({ coords: { latitude: 44.5, longitude: -72.7, accuracy: 8, altitude: null, heading: 90, speed: 5 } });
    gps.ok({ coords: { latitude: 44.5, longitude: -72.7, accuracy: 8, altitude: 900, heading: 90, speed: 0.5 } });
    expect(fixes[0]).toMatchObject({ lat: 44.5, lon: -72.7, acc: 8, heading: Math.PI / 2, speed: 5 });
    expect(fixes[0].alt).toBeNaN();
    expect(fixes[1]).toMatchObject({ alt: 900, heading: null });
  });

  it('blocked location explains where to allow it and stops watching; a lost signal keeps watching', () => {
    const { loc, errors } = make();
    loc.start();
    gps.bad({ code: 3 });
    expect(errors).toEqual(['Waiting for a GPS signal…']);
    expect(loc.active).toBe(true);
    gps.bad({ code: 1 });
    expect(errors[1]).toContain('Location Services');
    expect(gps.clearWatch).toHaveBeenCalledWith(7);
    expect(loc.active).toBe(false);
  });

  it('started quietly, it watches only where location is already allowed', async () => {
    for (const [permissions, calls] of [[undefined, 0], [{ query: async () => { throw new TypeError(); } }, 0], [{ query: async () => ({ state: 'prompt' }) }, 0],
      [{ query: async () => ({ state: 'denied' }) }, 0], [{ query: async () => ({ state: 'granted' }) }, 1]]) {
      vi.stubGlobal('navigator', { geolocation: gps, permissions });
      const { loc, errors } = make();
      await loc.startIfAllowed();
      expect(gps.watchPosition).toHaveBeenCalledTimes(calls);
      expect(errors).toEqual([]);
    }
  });

  it('a quiet start waiting for permission begins once it is given, if location is still wanted', async () => {
    for (const wanted of [true, false]) {
      gps.watchPosition.mockClear();
      const p = { state: 'prompt' };
      vi.stubGlobal('navigator', { geolocation: gps, permissions: { query: async () => p } });
      await make().loc.startIfAllowed(() => wanted);
      expect(gps.watchPosition).not.toHaveBeenCalled();
      p.state = 'granted'; p.onchange();
      expect(gps.watchPosition).toHaveBeenCalledTimes(+wanted);
    }
  });

  it('simulated location stops the GPS, ignores its fixes, and places the skier where tapped', () => {
    const { loc, fixes } = make();
    loc.start();
    loc.setSim(true);
    expect(gps.clearWatch).toHaveBeenCalledWith(7);
    gps.ok({ coords: { latitude: 1, longitude: 2, accuracy: 3, speed: 0 } });
    expect(fixes).toEqual([]);
    loc.simTeleport(100, 200);
    expect(fixes[0]).toMatchObject({ lat: 44.002, lon: -71.999, acc: 5, speed: 0, heading: null, sim: true });
    vi.advanceTimersByTime(1000);
    expect(fixes).toHaveLength(2);
    loc.start();
    expect(gps.watchPosition).toHaveBeenCalledTimes(1);
  });

  it('following a route moves its speed in metres each second and stops at the end', () => {
    const { loc, fixes } = make();
    loc.setSim(true);
    loc.simTeleport(0, 0);
    loc.simFollow([0, 0, 20, 0], 9);
    vi.advanceTimersByTime(4000);
    const xs = fixes.slice(1).map((f) => Math.round((f.lon + 72) * 1e5));
    expect(xs).toEqual([9, 18, 20, 20]);
    expect(fixes[1]).toMatchObject({ speed: 9, heading: Math.PI / 2 });
    expect(fixes[4].speed).toBe(0);
    loc.setSim(false);
    vi.advanceTimersByTime(5000);
    expect(fixes).toHaveLength(5);
  });
});

describe('on-device storage (src/store.js)', () => {
  function fakeIndexedDB() {
    const stores = {};
    const request = (fill) => { const r = {}; setTimeout(() => fill(r)); return r; };
    const transaction = (name) => {
      const { map, keyPath } = stores[name];
      const t = {};
      const done = (result) => { setTimeout(() => t.oncomplete?.()); return { result }; };
      t.objectStore = () => ({
        put: (v, k) => done(void map.set(k ?? v[keyPath], structuredClone(v))),
        get: (k) => done(structuredClone(map.get(k))),
        delete: (k) => done(void map.delete(k)),
        getAll: () => done([...map.values()].map((v) => structuredClone(v))),
      });
      return t;
    };
    const db = {
      objectStoreNames: { contains: (n) => n in stores },
      createObjectStore: (n, o = {}) => { stores[n] = { map: new Map(), keyPath: o.keyPath }; },
      transaction,
    };
    return { open: vi.fn(() => request((r) => { r.result = db; r.onupgradeneeded?.(); r.onsuccess(); })) };
  }
  function fakeLocalStorage() {
    const m = new Map();
    return { m, getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)) };
  }
  const idb = fakeIndexedDB();
  beforeEach(() => vi.stubGlobal('indexedDB', idb));
  afterEach(() => vi.unstubAllGlobals());

  it('saved ski days are kept, listed newest first, and deleted', async () => {
    expect(await sessions.list()).toEqual([]);
    await sessions.put({ id: 'a', start: 100, runs: [1] });
    await sessions.put({ id: 'b', start: 300 });
    await sessions.put({ id: 'c', start: 200 });
    expect((await sessions.list()).map((s) => s.id)).toEqual(['b', 'c', 'a']);
    expect(await sessions.get('a')).toEqual({ id: 'a', start: 100, runs: [1] });
    await sessions.del('a');
    expect(await sessions.get('a')).toBeUndefined();
    expect(globalThis.indexedDB.open).toHaveBeenCalledTimes(1);
    expect(globalThis.indexedDB.open).toHaveBeenCalledWith('weski', 1);
  });

  it('key-value entries round-trip', async () => {
    await kv.set('lastResort', { id: 'stowe' });
    expect(await kv.get('lastResort')).toEqual({ id: 'stowe' });
    expect(await kv.get('nothing')).toBeUndefined();
  });

  it('settings are stored under weski: as JSON, and a missing, broken or unreadable one gives the fallback', () => {
    const ls = fakeLocalStorage();
    vi.stubGlobal('localStorage', ls);
    prefs.set('units', { metric: true });
    expect(ls.m.get('weski:units')).toBe('{"metric":true}');
    expect(prefs.get('units', null)).toEqual({ metric: true });
    expect(prefs.get('missing', 'dflt')).toBe('dflt');
    ls.m.set('weski:broken', '{oops');
    expect(prefs.get('broken', 5)).toBe(5);
    prefs.set('off', false);
    expect(prefs.get('off', true)).toBe(false);
    vi.stubGlobal('localStorage', { getItem: () => { throw new Error('denied'); }, setItem: () => { throw new Error('full'); } });
    expect(prefs.get('units', 'dflt')).toBe('dflt');
    expect(() => prefs.set('units', 1)).not.toThrow();
  });

  it('asking to keep the data never fails, with or without the browser\'s storage manager', async () => {
    vi.stubGlobal('navigator', {});
    expect(() => persist()).not.toThrow();
    const ask = vi.fn(() => Promise.reject(new Error('no')));
    vi.stubGlobal('navigator', { storage: { persist: ask } });
    persist();
    expect(ask).toHaveBeenCalled();
    await Promise.resolve();
  });
});

describe('panel dragging (src/drag.js)', () => {
  const control = { closest: () => ({}) }, plain = { closest: () => null };
  function panel(top = 300) {
    const p = {
      ...events(), style: {}, captured: null,
      classes: new Set(),
      getBoundingClientRect: () => ({ top }),
      setPointerCapture: (id) => { p.captured = id; },
    };
    p.classList = { add: (c) => p.classes.add(c), remove: (c) => p.classes.delete(c) };
    return p;
  }
  const ptr = (p, type, clientY, extra = {}) => p.fire(type, { type, clientY, pointerId: 1, target: plain, timeStamp: 0, ...extra });
  const click = (p) => { const e = { preventDefault: vi.fn(), stopPropagation: vi.fn() }; p.fire('click', e); return e; };

  describe('dragPanel', () => {
    const setup = (opts = {}) => {
      const p = panel(), seen = [];
      dragPanel(p, { onDown: () => seen.push('down'), onUp: () => seen.push('up'), onTap: () => { seen.push('tap'); return true; }, ...opts });
      return { p, seen };
    };

    it('a pull down of more than 70 px closes; the panel follows the finger and snaps back after', () => {
      const { p, seen } = setup();
      ptr(p, 'pointerdown', 320);
      ptr(p, 'pointermove', 400);
      expect(p.style.transform).toBe('translateY(80px)');
      expect(p.classes.has('dragging')).toBe(true);
      expect(p.captured).toBe(1);
      ptr(p, 'pointerup', 400);
      expect(seen).toEqual(['down']);
      expect(p.style.transform).toBe('');
      expect(p.classes.has('dragging')).toBe(false);
    });

    it('a push up of more than 40 px calls onUp; a short pull calls nothing', () => {
      const { p, seen } = setup();
      ptr(p, 'pointerdown', 320); ptr(p, 'pointermove', 270); ptr(p, 'pointerup', 270);
      ptr(p, 'pointerdown', 320); ptr(p, 'pointermove', 360); ptr(p, 'pointerup', 360);
      expect(seen).toEqual(['up']);
    });

    it('without onUp the panel cannot be pushed above its resting place', () => {
      const { p } = setup({ onUp: undefined });
      ptr(p, 'pointerdown', 320);
      ptr(p, 'pointermove', 200);
      expect(p.style.transform).toBe('translateY(0px)');
    });

    it('a finger that moves under 6 px is a tap, and the click that follows it is swallowed', () => {
      const { p, seen } = setup();
      ptr(p, 'pointerdown', 320); ptr(p, 'pointermove', 324); ptr(p, 'pointerup', 324);
      expect(seen).toEqual(['tap']);
      const e = click(p);
      expect(e.preventDefault).toHaveBeenCalled();
      expect(e.stopPropagation).toHaveBeenCalled();
    });

    it('touches below the strip, on a control inside it, or by another finger are left alone', () => {
      const { p, seen } = setup();
      ptr(p, 'pointerdown', 400); ptr(p, 'pointermove', 500); ptr(p, 'pointerup', 500);
      ptr(p, 'pointerdown', 320, { target: control }); ptr(p, 'pointermove', 420); ptr(p, 'pointerup', 420);
      ptr(p, 'pointerdown', 320); ptr(p, 'pointermove', 420, { pointerId: 2 }); ptr(p, 'pointerup', 420, { pointerId: 2 });
      expect(seen).toEqual([]);
      expect(click(p).preventDefault).not.toHaveBeenCalled();
    });
  });

  describe('dragStops', () => {
    const STOPS = { full: 0, normal: 300, shrunk: 600 };
    const setup = () => {
      const p = panel(300), moves = [], settled = [];
      dragStops(p, { zone: () => 120, stops: () => STOPS, current: () => 'normal', move: (y) => moves.push(y), settle: (n, y) => settled.push([n, y]), onTap: () => true });
      return { p, moves, settled };
    };

    it('a slow drag settles at the nearest resting place', () => {
      const { p, settled } = setup();
      ptr(p, 'pointerdown', 400, { timeStamp: 0 });
      ptr(p, 'pointermove', 580, { timeStamp: 1000 });
      ptr(p, 'pointerup', 580, { timeStamp: 1000 });
      expect(settled).toEqual([['shrunk', 480]]);
      ptr(p, 'pointerdown', 400, { timeStamp: 2000 });
      ptr(p, 'pointermove', 500, { timeStamp: 3000 });
      ptr(p, 'pointerup', 500, { timeStamp: 3000 });
      expect(settled[1]).toEqual(['normal', 400]);
    });

    it('a quick flick goes on to the next resting place in its direction', () => {
      const { p, settled } = setup();
      ptr(p, 'pointerdown', 400, { timeStamp: 0 });
      ptr(p, 'pointermove', 430, { timeStamp: 50 });
      ptr(p, 'pointerup', 430, { timeStamp: 60 });
      ptr(p, 'pointerdown', 400, { timeStamp: 1000 });
      ptr(p, 'pointermove', 370, { timeStamp: 1050 });
      ptr(p, 'pointerup', 370, { timeStamp: 1060 });
      expect(settled.map((s) => s[0])).toEqual(['shrunk', 'full']);
    });

    it('stops dead at the top resting place and gives only a third of the finger\'s travel past the bottom one', () => {
      const { p, moves } = setup();
      ptr(p, 'pointerdown', 400);
      ptr(p, 'pointermove', 0);
      ptr(p, 'pointermove', 790);
      expect(moves).toEqual([0, 630]);
    });

    it('a tap calls onTap and swallows the click after it; no resting place is chosen', () => {
      const { p, settled } = setup();
      ptr(p, 'pointerdown', 400); ptr(p, 'pointerup', 400);
      expect(settled).toEqual([]);
      expect(click(p).preventDefault).toHaveBeenCalled();
    });
  });
});
