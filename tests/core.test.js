import { describe, it, expect } from 'vitest';
import { loadResort } from './helpers.js';
import { Router, suggestMeetingPoint } from '../src/routing.js';
import { Tracker, ST } from '../src/tracker.js';
import { pointAlong, lineLength } from '../src/geo.js';
import { Guide } from '../src/voice.js';
import { newRoom, applyMessage, publicState, roomInfo, spend, MAX_MEMBERS, MSG_PER_WINDOW, MSG_WINDOW_MS, IDLE_MS, TOUCH_SAVE_MS, touchDue, AWAY_MS } from '../worker/room.js';

const { resort, geo } = loadResort();
const router = new Router(resort, geo);
const poi = (name) => resort.pois.find((p) => p.name === name);
const trail = (name) => resort.trails.find((t) => t.name === name);
const lift = (name) => resort.lifts.find((l) => l.name === name);

describe('geo', () => {
  it('round-trips lat/lon and matches known summit elevation', () => {
    const [x, y] = geo.toLocal(44.9242294, -72.5256931); // Jay Peak summit (OSM), 1177 m
    const [lat, lon] = geo.toLatLon(x, y);
    expect(lat).toBeCloseTo(44.9242294, 6);
    expect(lon).toBeCloseTo(-72.5256931, 6);
    expect(geo.elev(x, y)).toBeGreaterThan(1150);
    expect(geo.elev(x, y)).toBeLessThan(1185);
  });
  it('whole-mountain data is present', () => {
    expect(resort.lifts.length).toBe(9);
    expect(resort.trails.length).toBeGreaterThan(100);
    expect(resort.parks.map((p) => p.name)).toEqual(expect.arrayContaining(['The Rusch', 'Rabbit Park', 'The Rabbit Hole', 'Shakedown', 'The Gully']));
    expect(resort.trails.filter((t) => t.slow).length).toBeGreaterThan(8);
  });
});

describe('routing', () => {
  const all = { maxDiff: 3, closed: new Set() };
  it('routes base to summit by lift', () => {
    const r = router.route({ node: poi('Tramside Base Lodge').n }, { node: poi('Sky Haus Deli').n }, all);
    expect(r.ok).toBe(true);
    expect(r.steps.some((s) => s.kind === 'lift')).toBe(true);
    expect(r.vertUp).toBeGreaterThan(500);
  });
  it('stays within the maximum difficulty when a way exists', () => {
    const from = { node: poi('Aerial Tram (top)').n }, to = { node: poi('Tramside Base Lodge').n };
    for (const maxDiff of [1, 2, 3]) {
      const r = router.route(from, to, { maxDiff, closed: new Set() });
      expect(r.ok).toBe(true);
      expect(r.over).toEqual([]);
      expect(Math.max(...r.steps.filter((s) => s.kind === 'ski').map((s) => s.d))).toBeLessThanOrEqual(maxDiff);
    }
  });
  it('still gives directions from a trail above the limit, leaving it as soon as possible', () => {
    const jfk = trail('JFK'), a = pointAlong(jfk.pts, jfk.len * 0.3);
    const to = { node: poi('Tramside Base Lodge').n };
    const r = router.route({ x: a[0], y: a[1] }, to, { maxDiff: 0, closed: new Set() });
    expect(r.ok).toBe(true);
    expect(r.overNow).toBe(true);
    expect(r.over.length).toBeGreaterThan(0);
    const free = router.route({ x: a[0], y: a[1] }, to, { maxDiff: 3, closed: new Set() });
    const overDist = (x, max) => x.steps.filter((s) => s.kind === 'ski' && s.d > max).reduce((n, s) => n + s.dist, 0);
    expect(overDist(r, 0)).toBeLessThanOrEqual(overDist(free, 0)); // no more hard terrain than the unrestricted route
    expect(r.time).toBeLessThan(3600); // reported time is real time, not the penalised search cost
  });
  it('warns rather than refuses when the only way is above the limit', () => {
    // From the tram summit there is no green way down: the route must exist and flag the harder trails.
    const r = router.route({ node: poi('Aerial Tram (top)').n }, { node: poi('Tramside Base Lodge').n }, { maxDiff: 0, closed: new Set() });
    expect(r.ok).toBe(true);
    expect(r.over.length).toBeGreaterThan(0);
    expect(r.overNow).toBe(false);
  });
  describe('a run whose pieces are rated differently (#314)', () => {
    const down = (upper, lower, short = 200) => {
      const ys = [400, 200, 200 - short], run = (id, t) => ({ id, d: 1, pts: [0, ys[id], 0, ys[id + 1]], ...t });
      const R = {
        trails: [run(0, upper), run(1, lower)], lifts: [],
        graph: {
          nodes: ys.map((y) => [0, y, y / 2 + 200]),
          edges: [0, 1].map((r) => ({ a: r, b: r + 1, k: 'p', r, len: ys[r] - ys[r + 1], pts: [0, ys[r], 0, ys[r + 1]] })),
        },
      };
      return new Router(R).route({ node: 0 }, { node: 2 }, { maxDiff: 1, closed: new Set() });
    };
    const levels = (r) => r.steps.map((s) => [s.name, s.d, s.over]);
    it('keeps the warning on an unnamed black piece that follows an unnamed blue one', () => {
      const r = down({}, { d: 2 });
      expect(levels(r)).toEqual([['Connector trail', 1, false], ['Connector trail', 2, true]]);
      expect(r.over).toEqual([r.steps[1]]);
      expect(r.overNow).toBe(false);
      const g = new Guide((m) => `${Math.round(m)} metres`), nav = { name: 'Base', route: r };
      expect(g.update({ ...nav, fresh: true }, 5).join()).not.toContain('Caution');
      r.steps[0].dist = 20;
      expect(g.update(nav, 5)).toEqual(['Continue onto Connector trail. Caution: that is above your limit.']);
    });
    it('keeps the warning on the harder lower part of a named run, in either order', () => {
      expect(levels(down({ name: 'Split' }, { name: 'Split', d: 2 }))).toEqual([['Split', 1, false], ['Split', 2, true]]);
      const hardFirst = down({ name: 'Split', d: 2 }, { name: 'Split' });
      expect(levels(hardFirst)).toEqual([['Split', 2, true], ['Split', 1, false]]);
      expect(hardFirst.overNow).toBe(true);
    });
    it('counts an unrated guess one level harder than the piece before it', () => {
      expect(levels(down({ name: 'Split' }, { name: 'Split', u: 1 }))).toEqual([['Split', 1, false], ['Split', 1, true]]);
    });
    it('never shows a black piece in the colour of a blue guess it follows', () => {
      expect(levels(down({ name: 'Split', u: 1 }, { name: 'Split', d: 2 }))).toEqual([['Split', 1, true], ['Split', 2, true]]);
    });
    it('keeps a step above the limit even when it is too short to list otherwise', () => {
      const r = down({ name: 'Split' }, { name: 'Split', d: 2 }, 2);
      expect(levels(r)).toEqual([['Split', 1, false], ['Split', 2, true]]);
      expect(r.over).toEqual([r.steps[1]]);
    });
    it('still joins pieces of the same level into one step', () => {
      const r = down({ name: 'Split' }, { name: 'Split' });
      expect(levels(r)).toEqual([['Split', 1, false]]);
      expect(r.steps[0].dist).toBeCloseTo(400);
    });
  });
  it('avoids confirmed closures and reports when limits block the way', () => {
    const from = { node: poi('Tramside Base Lodge').n }, to = { node: poi('Sky Haus Deli').n };
    const open = router.route(from, to, all);
    const usedLift = open.steps.find((s) => s.kind === 'lift');
    const closed = new Set(['l' + usedLift.ref]);
    const r2 = router.route(from, to, { maxDiff: 3, closed });
    if (r2.ok) expect(r2.steps.some((s) => s.kind === 'lift' && s.ref === usedLift.ref)).toBe(false);
    const allLifts = new Set(resort.lifts.map((l) => 'l' + l.id));
    expect(router.route(from, to, { maxDiff: 3, closed: allLifts })).toEqual({ ok: false, reason: 'no_route_closures' });
  });
  it('offers cut-acrosses beside blue-black runs (#222)', () => {
    // Blue-black runs count as level 1.5, which once matched no cut-across rate. Jay Peak has none, so its blues
    // are marked blue-black on a copy (the maps of resorts that have them live in R2, not in git).
    const bb = structuredClone(resort);
    for (const t of bb.trails) if (t.d === 1) t.bb = true;
    const wr = new Router(bb, geo);
    const half = wr.edges.filter((e) => e.k === 'v' && e.d % 1);
    expect(half.length).toBeGreaterThan(0);
    const usable = half.filter((e) => wr.leg(e, false, e.len, {}) || wr.leg(e, true, e.len, {}));
    expect(usable.length).toBeGreaterThan(half.length / 2);
  });
  it('never starts on a closed run beside the one you stand on (#207)', () => {
    // Near the bottom of Queen's Highway, Interstate is within reach and was offered as a start even when closed.
    let a = null, ref;
    for (const qh of resort.trails.filter((t) => t.name === "Queen's Highway")) {
      for (const f of [0.9, 0.8, 0.7]) {
        const p = pointAlong(qh.pts, qh.len * f);
        const e = router._snaps(p[0], p[1], 45, 1000).slice(1).map((s) => router.edges[s.e])
          .find((x) => x.k === 'p' && resort.trails[x.r].name === 'Interstate');
        if (e && !a) { a = p; ref = e.r; }
      }
    }
    expect(a).not.toBeNull();
    const to = { node: poi('Tramside Base Lodge').n };
    const r = router.route({ x: a[0], y: a[1] }, to, { maxDiff: 3, closed: new Set(['t' + ref]) });
    expect(r.ok).toBe(true);
    expect(r.steps.some((s) => s.kind === 'ski' && s.ref === ref)).toBe(false);
  });
  it('never skis uphill or rides a lift down', () => {
    const r = router.route({ node: poi('Stateside Hotel & Base Lodge').n }, { node: poi('Tramside Base Lodge').n }, all);
    expect(r.ok).toBe(true);
    for (const e of resort.graph.edges) if (e.k === 'l') expect(resort.graph.nodes[e.b][2]).toBeGreaterThan(resort.graph.nodes[e.a][2]);
  });
  it('routes between arbitrary points on trails and flags off-network places', () => {
    const v = trail('Vermonter'), u = trail('Interstate');
    const a = pointAlong(v.pts, 200), b = pointAlong(u.pts, 300);
    const r = router.route({ x: a[0] + 8, y: a[1] }, { x: b[0], y: b[1] }, all);
    expect(r.ok).toBe(true);
    expect(r.pts.length).toBeGreaterThan(10);
    expect(Math.hypot(r.pts[0] - a[0], r.pts[1] - a[1])).toBeLessThan(15);
    expect(router.route({ x: 50, y: 50 }, { x: b[0], y: b[1] }, all).reason).toBe('from_off_network');
    expect(router.route({ x: a[0], y: a[1] }, { x: 50, y: 50 }, all).reason).toBe('to_off_network');
  });
  it('suggests a shared meeting point', () => {
    const v = trail('Vermonter'), a = pointAlong(v.pts, 200);
    const m = suggestMeetingPoint(router, { x: a[0], y: a[1] }, null, all);
    expect(m.poi.name).toBeTruthy();
  });
});

describe('tracker', () => {
  // Simulate: ride the Flyer up, ski Ullr's Dream-ish trail down, with a GPS spike thrown in.
  function run() {
    const tr = new Tracker(geo, resort.lifts);
    let t = 1_700_000_000_000;
    const feed = (pts, speed, spikeAt = -1) => {
      const L = lineLength(pts);
      for (let d = 0; d < L; d += speed, t += 1000) {
        const [x, y] = pointAlong(pts, d);
        let [lat, lon] = geo.toLatLon(x, y);
        if (Math.round(d / speed) === spikeAt) lat += 0.01; // ~1.1 km jump
        tr.add({ lat, lon, acc: 8, t });
      }
    };
    const flyer = lift('Flyer Express Quad');
    feed(flyer.pts, 5);
    for (let i = 0; i < 20; i++, t += 1000) { const [lat, lon] = geo.toLatLon(flyer.pts.at(-2), flyer.pts.at(-1)); tr.add({ lat, lon, acc: 8, t }); }
    const down = trail('Vermonter');
    feed(down.pts.slice(0, 2).concat(down.pts.slice(0, 2)), 9); // (teleport to the trail start: test shortcut)
    for (let i = 0; i < 5; i++, t += 1000) { const [lat, lon] = geo.toLatLon(down.pts[0], down.pts[1]); tr.add({ lat, lon, acc: 8, t }); }
    const before = tr.rejected;
    feed(down.pts, 9, 30);
    return { tr, down, flyer, spikes: tr.rejected - before };
  }
  it('separates lift rides from skiing and filters spikes', () => {
    const { tr, down, flyer, spikes } = run();
    const s = tr.stats;
    expect(spikes).toBe(1);
    expect(s.liftCount).toBe(1);
    expect(s.runCount).toBe(1);
    expect(s.liftVert).toBeGreaterThan((flyer.top - flyer.bot) * 0.8);
    expect(s.skiDist).toBeGreaterThan(down.len * 0.8);
    expect(s.skiDist).toBeLessThan(down.len * 1.1);
    expect(s.vert).toBeGreaterThan((down.top - down.bot) * 0.8);
    expect(s.vert).toBeLessThan((down.top - down.bot) * 1.3);
    expect(s.topSpeed).toBeGreaterThan(8);
    expect(s.topSpeed).toBeLessThan(12); // the 1 km spike must not leak into top speed
    expect(s.avgSpeed).toBeGreaterThan(7);
    expect(s.avgSpeed).toBeLessThan(10);
    expect(tr.state).toBe(ST.SKI);
  });
  it('rejects inaccurate fixes', () => {
    const tr = new Tracker(geo, []);
    expect(tr.add({ lat: 44.93, lon: -72.51, acc: 500, t: 1 }).ok).toBe(false);
  });
});

describe('group room', () => {
  const hello = (i) => ({ t: 'hello', id: 'member-' + String(i).padStart(4, '0'), name: 'P' + i, avatar: 'girl-board', color: '#00aaff' });
  it('makes the display name optional', () => {
    const room = newRoom('ABCDEF', 0);
    const a = applyMessage(room, null, { ...hello(1), name: '' }, 1).join, b = applyMessage(room, null, { ...hello(2), name: '  ' }, 1).join;
    expect([room.members[a].name, room.members[b].name]).toEqual(['Skier 1', 'Skier 2']);
    applyMessage(room, a, { ...hello(1), name: '' }, 2);            // reconnecting keeps the same label
    expect(room.members[a].name).toBe('Skier 1');
    applyMessage(room, a, { ...hello(1), name: 'Sam' }, 3);
    expect(room.members[a].name).toBe('Sam');
  });
  it('remembers the mountain the group was started on', () => {
    const room = newRoom('ABCDEF', 0);
    applyMessage(room, null, { ...hello(1), resort: 'cannon-mountain' }, 1);
    applyMessage(room, null, { ...hello(2), resort: 'jay-peak' }, 2);            // a later member cannot move it
    expect(roomInfo(room, 3)).toEqual({ code: 'ABCDEF', resort: 'cannon-mountain', members: 2 });
    expect(publicState(room, new Set(), 3).resort).toBe('cannon-mountain');
    const old = newRoom('GHJKLM', 0);                                            // a group from before this was recorded
    const id = applyMessage(old, null, { ...hello(3), resort: 'Bad Id!' }, 1).join;
    applyMessage(old, id, { t: 'share', on: true }, 2);
    applyMessage(old, id, { t: 'pos', lat: 44.16, lon: -71.7 }, 3);
    expect(roomInfo(old, 4)).toEqual({ code: 'GHJKLM', resort: null, members: 1 });   // never a position (#223)
  });
  it('lets one connection be only one member (#223)', () => {
    const room = newRoom('ABCDEF', 0);
    const a = applyMessage(room, null, hello(1), 1).join;
    expect(applyMessage(room, a, { ...hello(1), name: 'Sam' }, 2).changed).toBe(true);   // the app re-sends its own id
    expect(applyMessage(room, a, hello(2), 3).error).toBe('one_id');
    expect(Object.keys(room.members)).toEqual([a]);
  });
  it('caps the messages one connection may send (#223)', () => {
    let b, ok = 0;
    for (let i = 0; i < 50; i++) { const [yes, next] = spend(b, 1000 + i); b = next; if (yes) ok++; }
    expect(ok).toBe(MSG_PER_WINDOW);
    expect(spend(b, 1000 + MSG_WINDOW_MS)[0]).toBe(true);                         // a new window starts
  });
  it('caps at 20 members, lets existing members rejoin', () => {
    const room = newRoom('ABCDEF', 0);
    for (let i = 0; i < MAX_MEMBERS; i++) expect(applyMessage(room, null, hello(i), 1).join).toBeTruthy();
    expect(applyMessage(room, null, hello(99), 1).error).toBe('full');
    expect(applyMessage(room, null, { ...hello(3), key: room.members['member-0003'].key }, 1).join).toBe('member-0003');
  });
  it('a member whose phone went quiet for hours stops counting, and counts again when it comes back (#318)', () => {
    const room = newRoom('ABCDEF', 0);
    const a = applyMessage(room, null, hello(1), 1).join, b = applyMessage(room, null, hello(2), 1).join;
    applyMessage(room, a, { t: 'ping' }, AWAY_MS - 1);                            // a stays connected, b never tapped Leave
    expect(publicState(room, new Set([a]), AWAY_MS - 1).members.map((m) => m.id)).toEqual([a, b]);
    expect(publicState(room, new Set([a]), AWAY_MS + 1).members.map((m) => m.id)).toEqual([a]);
    expect(roomInfo(room, AWAY_MS + 1).members).toBe(1);
    applyMessage(room, null, { ...hello(2), key: room.members[b].key }, AWAY_MS + 2);
    expect(publicState(room, new Set([a, b]), AWAY_MS + 3).members).toHaveLength(2);
    expect(room.members[b].joined).toBe(1);                                       // the same member, not a new one
  });
  it('members who went quiet do not fill the group, and the creator keeps their place (#318)', () => {
    const room = newRoom('ABCDEF', 0);
    for (let i = 0; i < MAX_MEMBERS; i++) applyMessage(room, null, hello(i), 1);
    const later = AWAY_MS + 1;
    for (let i = 2; i < MAX_MEMBERS; i++) applyMessage(room, hello(i).id, { t: 'ping' }, later);   // 0 (creator) and 1 are gone
    expect(applyMessage(room, null, hello(50), later).join).toBeTruthy();
    expect(applyMessage(room, null, hello(51), later).join).toBeTruthy();
    expect(applyMessage(room, null, hello(52), later).error).toBe('full');
    expect(room.owner).toBe(hello(0).id);
    expect(room.members[hello(0).id]).toBeTruthy();
    expect(room.members[hello(1).id]).toBeUndefined();
    expect(Object.keys(room.members).length).toBeLessThanOrEqual(MAX_MEMBERS + 1);
  });
  it('a creator who leaves hands the group to someone still there, not to someone long gone (#318)', () => {
    const room = newRoom('ABCDEF', 0);
    const [a, b, c] = [1, 2, 3].map((i) => applyMessage(room, null, hello(i), 1).join);
    applyMessage(room, c, { t: 'ping' }, AWAY_MS + 1);
    applyMessage(room, a, { t: 'leave' }, AWAY_MS + 2);
    expect(room.owner).toBe(c);
    expect(room.members[b]).toBeTruthy();
  });
  it('shared closures carry the stamp of the map build they were marked on (#326)', () => {
    const room = newRoom('ABCDEF', 0);
    const id = applyMessage(room, null, hello(1), 1).join;
    expect(publicState(room, new Set(), 1).closuresBuild).toBe(null);
    applyMessage(room, id, { t: 'closures', list: ['t12', 'l3', 'nope'], build: 'abc123' }, 2);
    expect(publicState(room, new Set(), 3)).toMatchObject({ closures: ['t12', 'l3'], closuresBuild: 'abc123' });
    applyMessage(room, id, { t: 'closures', list: ['t7'] }, 4);                   // an app from before the stamp
    expect(publicState(room, new Set(), 5)).toMatchObject({ closures: ['t7'], closuresBuild: null });
    applyMessage(room, id, { t: 'closures', list: ['t7'], build: '<b>' + 'x'.repeat(99) }, 6);
    expect(room.closuresBuild).toBe(null);
  });
  it('only stores positions after opt-in and keeps last update time when paused', () => {
    const room = newRoom('ABCDEF', 0);
    const id = applyMessage(room, null, hello(1), 1).join;
    applyMessage(room, id, { t: 'pos', lat: 44.93, lon: -72.51 }, 2);
    expect(room.members[id].pos).toBe(null);
    applyMessage(room, id, { t: 'share', on: true }, 3);
    applyMessage(room, id, { t: 'pos', lat: 44.93, lon: -72.51, acc: 5 }, 1000);
    applyMessage(room, id, { t: 'share', on: false }, 2000);
    applyMessage(room, id, { t: 'pos', lat: 45, lon: -72 }, 3000);
    const st = publicState(room, new Set([id]), 4000);
    expect(st.members[0]).toMatchObject({ sharing: false, online: true, pos: { lat: 44.93, at: 1000 } });
    // already paused: only a pause that also removes the last location changes anything
    expect(applyMessage(room, id, { t: 'share', on: false }, 4500)).toEqual({ changed: false });
    expect(applyMessage(room, id, { t: 'share', on: false, clear: true }, 5000)).toEqual({ changed: true });
    expect(room.members[id].pos).toBe(null);
  });
  it('a group that only pings is saved as active about hourly, so it is not wiped while connected (#222)', () => {
    const H = 60 * 60 * 1000, room = newRoom('ABCDEF', 0);
    const id = applyMessage(room, null, hello(1), 1).join;
    let saved = room.touched;                                   // the join changes the room, so it is stored
    for (let t = 10 * 60 * 1000; t <= 13 * H; t += 10 * 60 * 1000) {
      expect(applyMessage(room, id, { t: 'ping' }, t).changed).toBe(false);
      if (touchDue(room, saved)) saved = room.touched;          // what GroupRoom.webSocketMessage writes
    }
    expect(room.touched - saved).toBeLessThan(TOUCH_SAVE_MS);
    expect(13 * H - saved).toBeLessThan(IDLE_MS);               // the room's alarm, reading storage, keeps the group
    expect(touchDue(room, room.touched)).toBe(false);
  });
  it('only the creator can close; leaving hands over ownership', () => {
    const room = newRoom('ABCDEF', 0);
    const a = applyMessage(room, null, hello(1), 1).join, b = applyMessage(room, null, hello(2), 1).join;
    expect(applyMessage(room, b, { t: 'close' }, 2).error).toBe('not_owner');
    expect(applyMessage(room, a, { t: 'leave' }, 3).left).toBe(true);
    expect(applyMessage(room, b, { t: 'close' }, 4).closed).toBe(true);
  });
  it('sanitises names and rejects junk', () => {
    const room = newRoom('ABCDEF', 0);
    expect(applyMessage(room, null, { t: 'hello', id: 'x', name: 'a' }, 1).error).toBe('bad_id');
    const id = applyMessage(room, null, { ...hello(1), name: '<b>Zed</b>' + 'x'.repeat(50) }, 1).join;
    expect(room.members[id].name.length).toBeLessThanOrEqual(20);
    expect(room.members[id].name).not.toMatch(/[<>]/);
    expect(applyMessage(room, id, { t: 'pos', lat: 999, lon: 0 }, 2).changed).toBe(false);
  });
});

