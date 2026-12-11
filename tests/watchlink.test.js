import { describe, it, expect, vi } from 'vitest';
import { bearing, compass, watchFriends, watchMeet, watchSos, watchNav, watchSnapshot, parseCommand, unescapeHtml, byteSize, WatchBridge, WATCH_MAX_BYTES, WATCH_V } from '../src/watchlink.js';
import { emergencyFor, mainNumber } from '../src/emergency.js';

const fmt = { dist: (m) => `${Math.round(m)} m`, age: (s) => `${Math.round(s)}s` };

describe('watch link: directions to friends', () => {
  it('gives compass bearings from map metres', () => {
    expect(bearing(0, 100)).toBe(0);
    expect(bearing(100, 0)).toBe(90);
    expect(bearing(0, -100)).toBe(180);
    expect(bearing(-100, 0)).toBe(270);
    expect(bearing(-1, 1000)).toBe(0); // 359.94 rounds to 360, shown as 0
    expect(compass(0)).toBe('N');
    expect(compass(44)).toBe('NE');
    expect(compass(200)).toBe('S');
    expect(compass(337)).toBe('NW');
    expect(compass(359)).toBe('N');
  });

  it('lists live friends nearest first, then stale ones, then those with no position', () => {
    const me = { x: 0, y: 0 };
    const list = [
      { id: 'a', name: 'Anna', color: '#ff0000', has: true, x: 300, y: 400, age: 5, stale: false, st: 'ski', inBounds: true },
      { id: 'b', name: 'Ben', color: '#00ff00', has: true, x: 0, y: 50, age: 400, stale: true, inBounds: true },
      { id: 'c', name: 'Cleo', color: 'red', has: false, paused: true },
      { id: 'd', name: 'Dev', color: '#0000ff', has: true, x: -100, y: 0, age: 12, stale: false, st: 'lift', liftName: 'Gondola', inBounds: true },
    ];
    const out = watchFriends(list, me, fmt);
    expect(out.map((f) => f.id)).toEqual(['d', 'a', 'b', 'c']);
    expect(out[0]).toMatchObject({ dist: '100 m', deg: 270, dir: 'W', what: 'On Gondola', stale: false, age: '12s' });
    expect(out[1]).toMatchObject({ m: 500, dir: 'NE', what: 'Skiing' });
    expect(out[3]).toMatchObject({ what: 'Paused', stale: true, color: '#2fb6a6' }); // a colour that is not #rrggbb is replaced
    expect(out[3].dist).toBeUndefined();
  });

  it('gives no distance or arrow while my own position is unknown', () => {
    const [f] = watchFriends([{ id: 'a', name: 'Anna', has: true, x: 1, y: 1, age: 3, stale: false, inBounds: false }], null, fmt);
    expect(f.dist).toBeUndefined();
    expect(f.what).toBe('Away from the mountain');
  });

  it('translates its words', () => {
    const t = (s, x) => (s === 'On {0}' ? `Sur ${x}` : s === 'Skiing' ? 'Ski' : s);
    const out = watchFriends([{ id: 'a', name: 'A', has: true, x: 0, y: 0, age: 1, liftName: 'Télécabine' }], { x: 0, y: 0 }, fmt, t);
    expect(out[0].what).toBe('Sur Télécabine');
  });

  it('places the meeting point', () => {
    expect(watchMeet(null, null, fmt)).toBe(null);
    expect(watchMeet({ name: 'Summit hut', x: 0, y: 200 }, { x: 0, y: 0 }, fmt)).toEqual({ name: 'Summit hut', m: 200, dist: '200 m', deg: 0, dir: 'N' });
    expect(watchMeet({ x: 5, y: 5 }, null, fmt)).toEqual({ name: 'Meeting point' });
  });
});

describe('watch link: emergency screen', () => {
  it('carries the patrol and general numbers of a real mountain, with dialable numbers', () => {
    const E = emergencyFor('stowe');
    const s = watchSos(E, mainNumber(E.general), { coords: '44.53° N, 72.78° W', near: ['On Nosedive', 'Near lift Fourrunner'], old: null });
    expect(s.patrol).not.toBe(null);
    expect(s.patrol.tel).toMatch(/^\+?[\d,]+$/);
    expect(s.general.map((g) => g.phone)).toContain('911');
    expect(s.main).toBe('911');
    expect(s.near).toBe('On Nosedive · Near lift Fourrunner');
  });
  it('works for a mountain with no patrol number and with no position', () => {
    const E = emergencyFor('no-such-mountain');
    const s = watchSos(E, mainNumber(E.general), null);
    expect(s.patrol).toBe(null);
    expect(s.coords).toBe(null);
    expect(s.general.length).toBeGreaterThan(0);
  });
  it('uses 112 as the number to call in the Alps', () => {
    const E = emergencyFor('zermatt');
    expect(watchSos(E, mainNumber(E.general), null).main).toBe('112');
  });
});

describe('watch link: snapshot', () => {
  it('turns the app\'s step lines back into plain text', () => {
    expect(unescapeHtml('Ski Lord&#39;s &amp; Lady&#39;s, then ride Gondola')).toBe("Ski Lord's & Lady's, then ride Gondola");
    expect(unescapeHtml('&amp;lt;b&amp;gt;')).toBe('&lt;b&gt;'); // decoded once only
  });
  it('keeps directions short and marks the step for the wrist tap', () => {
    const n = watchNav({ to: 'Anna', next: 'Ride Gondola, then ski Upper Lord', meta: '12 min · 2.1 mi', step: 'lift:Gondola|ski:Upper Lord' });
    expect(n).toMatchObject({ to: 'Anna', arrived: false, problem: null, step: 'lift:Gondola|ski:Upper Lord' });
    expect(watchNav(null)).toBe(null);
  });
  it('stays under the size limit even with twenty long names', () => {
    const friends = Array.from({ length: 20 }, (_, i) => ({ id: 'id' + i, name: 'X'.repeat(200), has: true, x: i, y: i, age: 1, st: 'ski', liftName: 'L'.repeat(200) }));
    const snap = watchSnapshot({ resort: 'Stowe', group: { code: 'ABCD', friends: watchFriends(friends, { x: 0, y: 0 }, fmt) } });
    expect(byteSize(snap)).toBeLessThan(WATCH_MAX_BYTES);
    expect(snap.group.friends.length).toBe(20);
    expect(snap.group.friends[0].name.length).toBeLessThanOrEqual(24);
    expect(snap.v).toBe(WATCH_V);
  });
  it('drops friends from the end rather than going over the limit', () => {
    const friends = Array.from({ length: 400 }, (_, i) => ({ id: 'x' + i, name: 'Name' + i, color: '#123456', what: 'W'.repeat(60) }));
    const snap = watchSnapshot({ group: { code: 'ABCD', friends } });
    expect(byteSize(snap)).toBeLessThanOrEqual(WATCH_MAX_BYTES);
    expect(snap.group.friends.length).toBeLessThan(400);
  });
});

describe('watch link: buttons on the watch', () => {
  it('accepts only known commands', () => {
    expect(parseCommand({ cmd: 'start' })).toEqual({ type: 'start' });
    expect(parseCommand('{"cmd":"stop"}')).toEqual({ type: 'stop' });
    expect(parseCommand({ cmd: 'friend', id: 'abc' })).toEqual({ type: 'friend', id: 'abc' });
    expect(parseCommand({ cmd: 'friend' })).toBe(null);
    expect(parseCommand({ cmd: 'friend', id: 'x'.repeat(65) })).toBe(null);
    expect(parseCommand({ cmd: 'buy' })).toBe(null);
    expect(parseCommand('not json')).toBe(null);
    expect(parseCommand(null)).toBe(null);
  });
});

describe('watch link: bridge', () => {
  function fakePlugin(status = { paired: true, installed: true, reachable: true }) {
    const listeners = {};
    return {
      listeners,
      update: vi.fn(async () => {}),
      status: vi.fn(async () => status),
      addListener: vi.fn(async (name, fn) => { listeners[name] = fn; }),
    };
  }

  it('sends nothing when no watch with the app is paired', async () => {
    const p = fakePlugin({ paired: true, installed: false });
    const b = new WatchBridge(p);
    expect(await b.start()).toBe(false);
    expect(b.push(watchSnapshot({ resort: 'Stowe' }))).toBe(false);
    expect(p.update).not.toHaveBeenCalled();
  });

  it('starts sending once the watch app is installed', async () => {
    const p = fakePlugin({ paired: true, installed: false });
    let now = 0;
    const b = new WatchBridge(p, { now: () => now });
    await b.start();
    p.listeners.watch({ paired: true, installed: true, reachable: false });
    expect(b.push(watchSnapshot({ resort: 'Stowe', at: now }))).toBe(true);
  });

  it('waits between snapshots, skips repeats, and still sends a heartbeat', async () => {
    const p = fakePlugin();
    let now = 0;
    const b = new WatchBridge(p, { now: () => now, gap: 2000, heartbeat: 30000 });
    await b.start();
    expect(b.push(watchSnapshot({ resort: 'Stowe', at: now }))).toBe(true);
    now = 1000;
    expect(b.push(watchSnapshot({ resort: 'Jay Peak', at: now }))).toBe(false); // too soon
    now = 2500;
    expect(b.push(watchSnapshot({ resort: 'Jay Peak', at: now }))).toBe(true);
    now = 6000;
    expect(b.push(watchSnapshot({ resort: 'Jay Peak', at: now }))).toBe(false); // nothing changed
    now = 33000;
    expect(b.push(watchSnapshot({ resort: 'Jay Peak', at: now }))).toBe(true); // heartbeat
    now = 33100;
    expect(b.push(watchSnapshot({ resort: 'Stowe', at: now }), true)).toBe(true); // forced (after a button press)
    expect(p.update).toHaveBeenCalledTimes(4);
    expect(JSON.parse(p.update.mock.calls[3][0].json).resort).toBe('Stowe');
  });

  it('hands checked button presses to the app and ignores the rest', async () => {
    const p = fakePlugin();
    const b = new WatchBridge(p);
    const got = [];
    b.onCommand = (c) => got.push(c);
    await b.start();
    p.listeners.command({ json: '{"cmd":"start"}' });
    p.listeners.command({ json: '{"cmd":"delete-everything"}' });
    p.listeners.command({ cmd: 'friend', id: 'f1' });
    expect(got).toEqual([{ type: 'start' }, { type: 'friend', id: 'f1' }]);
  });

  it('survives a plugin that is missing', async () => {
    const b = new WatchBridge({ addListener: async () => { throw new Error('not implemented'); }, status: async () => ({}) });
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    expect(await b.start()).toBe(false);
    warn.mockRestore();
  });
});
