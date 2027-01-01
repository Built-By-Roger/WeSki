import { describe, it, expect, vi } from 'vitest';
import { TurnCues, watchLift, bearing, compass, watchFriends, watchMeet, watchSos, watchNav, watchTurn, routeLine, faceKey, riderOf, watchSnapshot, parseCommand, unescapeHtml, byteSize, WatchBridge, WATCH_MAX_BYTES, WATCH_V } from '../src/watchlink.js';
import { cueLine, Guide } from '../src/voice.js';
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
    expect(watchMeet({ name: 'Summit hut', x: 0, y: 200 }, { x: 0, y: 0 }, fmt)).toEqual({ name: 'Summit hut', x: 0, y: 200, m: 200, dist: '200 m', deg: 0, dir: 'N' });
    expect(watchMeet({ x: 5, y: 5 }, null, fmt)).toEqual({ name: 'Meeting point', x: 5, y: 5 });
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
  it("carries the phone's language, and English for anything odd", () => {
    expect(watchSnapshot({ lang: 'de' }).lang).toBe('de');
    expect(watchSnapshot({ lang: '<b>' }).lang).toBe('en');
    expect(watchSnapshot({}).lang).toBe('en');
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

describe('watch link: wrist taps during directions', () => {
  const route = (dist, next = true, kind = 'ski') => ({ steps: [{ kind, name: 'Upper Lord', dist }, ...(next ? [{ kind: 'lift', name: 'Gondola', dist: 1200 }] : [])] });
  it('taps at the start, before a turn and at the turn, once each', () => {
    const c = new TurnCues(() => 1000);
    const ids = [];
    const step = (nav, v = 8) => { const cue = c.update(nav, v); if (cue && cue.id !== ids.at(-1)?.id) ids.push(cue); };
    step({ route: route(900), fresh: true });
    step({ route: route(800) });             // far from the turn: nothing new
    step({ route: route(190) });             // 8 m/s: heads-up from 200 m (25 s), turn from 87 m
    step({ route: route(180) });             // same heads-up, no second tap
    step({ route: route(80) });
    step({ route: route(60) });
    step({ route: route(0), arrived: true });
    expect(ids.map((x) => x.kind)).toEqual(['start', 'prep', 'turn', 'arrive']);
    expect(new Set(ids.map((x) => x.id)).size).toBe(4);
  });
  it('on a lift, taps once shortly before the top', () => {
    const c = new TurnCues();
    c.update({ route: route(600, true, 'lift'), fresh: true }, 4);
    expect(c.update({ route: route(400, true, 'lift') }, 4).kind).toBe('start');
    expect(c.update({ route: route(140, true, 'lift') }, 4).kind).toBe('turn');
  });
  it('starts again with new ids after directions end', () => {
    const c = new TurnCues(() => 1);
    const a = c.update({ route: route(900), fresh: true }, 5);
    expect(c.update(null, 0)).toBe(null);
    const b = c.update({ route: route(900), fresh: true }, 5);
    expect(b.id).not.toBe(a.id);
  });
});

describe('watch link: asking for a wrist tap', () => {
  const plugin = (installed = true, state = 'prompt') => ({
    addListener: async () => {}, status: async () => ({ paired: true, installed }),
    tap: vi.fn(async () => {}), endTaps: vi.fn(async () => {}), tapPermission: vi.fn(async () => ({ state })),
  });
  const started = async (p) => { const b = new WatchBridge(p); await b.start(); return b; };
  it('sends each cue with its words, and none for a new route', async () => {
    const p = plugin(), b = await started(p);
    b.tap({ id: 'a-1', kind: 'start' }, 'Ski Ridge.'); b.tap({ id: 'a-2', kind: 'turn' }, 'Turn left onto Ridge.');
    b.endTaps();
    expect(p.tap.mock.calls.map(([x]) => x)).toEqual([{ id: 'a-1', kind: 'start', text: '' }, { id: 'a-2', kind: 'turn', text: 'Turn left onto Ridge.' }]);
    expect(p.endTaps).toHaveBeenCalledTimes(1);
  });
  it('does and asks nothing without a watch that has the app', async () => {
    const p = plugin(false), b = await started(p), explain = vi.fn();
    b.tap({ id: 'a-1', kind: 'turn' }, 'x'); b.endTaps(); await b.askTaps(explain);
    for (const f of [p.tap, p.endTaps, p.tapPermission, explain]) expect(f).not.toHaveBeenCalled();
  });
  it('asks for notifications only when the phone never asked, and says why first', async () => {
    const p = plugin(), order = [];
    p.tapPermission.mockImplementation(async ({ ask }) => { order.push(ask); return { state: ask ? 'granted' : 'prompt' }; });
    expect(await (await started(p)).askTaps(() => order.push('why'))).toBe('granted');
    expect(order).toEqual([false, 'why', true]);
    for (const state of ['granted', 'denied']) {
      const q = plugin(true, state), explain = vi.fn();
      expect(await (await started(q)).askTaps(explain)).toBe(state);
      expect(q.tapPermission.mock.calls).toEqual([[{ ask: false }]]);
      expect(explain).not.toHaveBeenCalled();
    }
  });
  it('carries on when a tap or the question fails', async () => {
    const p = plugin(), fail = async () => { throw new Error('not implemented'); }, warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    Object.assign(p, { tap: fail, endTaps: fail, tapPermission: fail });
    const b = await started(p);
    b.tap({ id: 'a-1', kind: 'turn' }, 'x'); b.endTaps(); await b.askTaps(() => {});
    expect(warn).toHaveBeenCalledTimes(3);
    warn.mockRestore();
  });
  it('tells a new watch app that taps are asked for, so the snapshot plays none', () => {
    expect(watchNav({ to: 'Anna', cue: { id: 'a-1', kind: 'turn' } }).cue).toEqual({ id: 'a-1', kind: 'turn', asked: true });
  });
  it('words each cue as the voice does', () => {
    const dist = (m) => `${m} m`, cues = new TurnCues(), guide = new Guide(dist), said = [], shown = [];
    const ski = { kind: 'ski', name: 'Upper Lord' }, lift = { kind: 'lift', name: 'Gondola' }, left = { kind: 'ski', name: 'Ridge', turn: -80, over: true };
    let last;
    for (const nav of [{ fresh: true, route: { time: 300, steps: [{ ...ski, dist: 900 }, { ...left, dist: 500 }] } }, { route: { steps: [{ ...ski, dist: 190 }, left] } }, { route: { steps: [{ ...ski, dist: 80 }, left] } },
      { route: { steps: [{ ...lift, dist: 100 }, { ...ski, turn: 0 }] } }, { route: { steps: [{ ...ski, dist: 50 }] } }, { arrived: true, route: { steps: [{ ...ski, dist: 5 }] } }]) {
      nav.name = 'the lodge';
      said.push(...guide.update(nav, 8));
      const cue = cues.update(nav, 8);
      if (cue.id !== last) { last = cue.id; if (cue.kind !== 'start') shown.push(cueLine(cue.kind, nav, dist)); }
    }
    expect(shown).toEqual(said.slice(1));
    expect(shown).toEqual(['In 190 m, turn left onto Ridge.', 'Turn left onto Ridge. Caution: that is above your limit.', 'At the top, continue onto Upper Lord.', 'the lodge is just ahead.', 'You have arrived at the lodge.']);
  });
});

describe('watch link: lift waits', () => {
  const text = (sec, live) => `${Math.round(sec / 60)} min${live ? ' now' : ''}`;
  const lifts = [{ name: 'Gondola', pts: [0, 0, 0, 500, 500, 900] }, { name: 'Quad', pts: [100, 0, 100, 400] }, { name: 'Hidden', hide: true, pts: [5, 5, 9, 9] }];
  it('shows the first lift on the route', () => {
    expect(watchLift({ steps: [{ kind: 'ski' }, { kind: 'lift', name: 'Quad', wait: 360, live: 3 }], text })).toEqual({ name: 'Quad', wait: '6 min now' });
    expect(watchLift({ steps: [{ kind: 'lift', name: 'Quad' }], text })).toBe(null);
  });
  it('otherwise the lift whose bottom is nearest, within 150 m, when not riding', () => {
    const waits = { 0: 300, 1: 120, 2: 60 };
    expect(watchLift({ lifts, me: { x: 90, y: 10 }, waits, live: {}, text })).toEqual({ name: 'Quad', wait: '2 min' });
    expect(watchLift({ lifts, me: { x: 6, y: 6 }, waits, live: { 0: 2 }, text })).toEqual({ name: 'Gondola', wait: '5 min now' });
    expect(watchLift({ lifts, me: { x: 1000, y: 1000 }, waits, text })).toBe(null);
    expect(watchLift({ lifts, me: { x: 90, y: 10 }, riding: true, waits, text })).toBe(null);
    expect(watchLift({ lifts, me: { x: 90, y: 10 }, waits: {}, text })).toBe(null);
  });
  it('carries cue and lift through the snapshot', () => {
    const n = watchNav({ to: 'Anna', next: 'x', cue: { id: 'a-1', kind: 'turn' }, left: '300 ft', lift: { name: 'Quad', wait: '6 min' } });
    expect(n).toMatchObject({ cue: { id: 'a-1', kind: 'turn' }, left: '300 ft', lift: { name: 'Quad', wait: '6 min' } });
    expect(watchSnapshot({ lift: { name: 'Quad', wait: '2 min' } }).lift).toEqual({ name: 'Quad', wait: '2 min' });
  });
});

describe('watch link: map, pictures and the big arrow', () => {
  const plugin = () => { const sent = []; return { sent, addListener: async () => {}, status: async () => ({ paired: true, installed: true }), update: async () => {}, file: async (f) => { sent.push(f); } }; };
  it('sends each file once, and again when the watch asks', async () => {
    const p = plugin(), b = new WatchBridge(p); await b.start();
    expect(b.file('map', 'jay-1', () => '{}')).toBe(true);
    expect(b.file('map', 'jay-1', () => '{}')).toBe(false);
    expect(b.file('face', 'k', () => null)).toBe(false);
    b.resend();
    expect(b.file('map', 'jay-1', () => '{}')).toBe(true);
    expect(p.sent.map((f) => f.key)).toEqual(['jay-1', 'jay-1']);
    expect(parseCommand({ cmd: 'map' })).toEqual({ type: 'map' });
  });
  it('sends nothing without a watch', () => { expect(new WatchBridge(plugin()).file('map', 'a', () => '{}')).toBe(false); });
  it('places friends on the map only when they are on it, with their own picture', () => {
    const f = { id: 'a', name: 'Anna', color: '#ff0000', avatar: 'girl-board~x', has: true, x: 10.4, y: 20.6, age: 1, inBounds: true };
    const [on] = watchFriends([f], null, fmt), [off] = watchFriends([{ ...f, inBounds: false }], null, fmt);
    expect(on).toMatchObject({ x: 10, y: 21, who: 'girl-board', pic: faceKey('girl-board~x', '#ff0000') });
    expect(off.x).toBe(undefined);
    expect(riderOf('??')).toBe('boy-ski');
  });
  it('sends the line of the directions, coarser when long, and drops it before anything else', () => {
    expect(routeLine([0, 0, 50, 1, 100, 0, 100, 80])).toEqual([0, 0, 100, 0, 0, 80]);
    expect(routeLine(null)).toBe(null);
    const long = Array.from({ length: 8000 }, (_, i) => (i % 2 ? 60 * Math.sin(i / 90) : i * 2)), line = routeLine(long);
    expect(line.length / 2).toBeLessThanOrEqual(500);
    expect(line.length / 2).toBeGreaterThan(100);
    const nav = watchNav({ to: 'Anna', line }), group = (n) => ({ friends: Array.from({ length: n }, (_, i) => ({ id: `${i}`, name: 'x'.repeat(40) })) });
    expect(watchSnapshot({ nav, group: group(5) }).nav.line).toEqual(line);
    const alone = byteSize(watchSnapshot({ nav: watchNav({ to: 'Anna' }), group: group(0) })), each = byteSize(group(2)) - byteSize(group(1)), n = Math.floor((WATCH_MAX_BYTES - alone - 200) / (each + 1));
    const full = watchSnapshot({ nav, group: group(n) });
    expect(full.nav.line).toBe(null);
    expect(full.group.friends.length).toBe(n);
    expect(nav.line).toEqual(line);
  });
  it('shows the turn at the end of the step you are on', () => {
    const chip = (s) => ({ name: s.name, color: '#1fa750', sym: '●' }), ski = (turn) => ({ kind: 'ski', name: 'Ridge', turn });
    expect(watchTurn([ski(0), ski(-80)], chip)).toEqual({ icon: 'turn', turn: -80, onto: { name: 'Ridge', color: '#1fa750', sym: '●' } });
    expect(watchTurn([ski(0), ski(10)], chip).icon).toBe('on');
    const at = watchTurn([ski(0), { ...ski(-80), start: [10.4, 20.6] }], chip).at;
    expect(watchNav({ to: 'Anna', at }).at).toEqual({ x: 10, y: 21 });
    expect(watchNav({ to: 'Anna' }).at).toBe(null);
    expect(watchTurn([ski(0), { kind: 'lift', name: 'Quad' }], chip)).toEqual({ icon: 'lift' });
    expect(watchTurn([ski(0), { kind: 'walk' }], chip)).toEqual({ icon: 'walk' });
    expect(watchTurn([ski(0)], chip)).toEqual({ icon: 'end' });
  });
});
