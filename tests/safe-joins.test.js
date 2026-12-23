import { describe, it, expect } from 'vitest';
import { Router, suggestMeetingPoint } from '../src/routing.js';
import { phrase } from '../src/voice.js';
import { overWarning, deadEndWarning, climbWarning, acrossWarning } from '../src/routesteps.js';
import { readFileSync } from 'node:fs';

// A ski join is a straight line the map build adds where a run stops short of the next one (#657). Nobody marked or
// checked the ground under it, so directions judge it by the terrain: its steepness and climb count against the skier.

/** Two green runs down the y axis, joined by `len` metres of open ground with the heights h(0..len) below the first. */
function hill(len, h, { level = 0, detour = false, width = 900, detourLevel = level, firstLevel = detourLevel, names = ['Upper', 'Lower'], ok, geo = true } = {}) {
  const end = -h(len);
  const elev = (x, y) => (y >= 0 ? 1000 + y * 0.1 : y >= -len ? 1000 - h(-y) : 1000 + end + (y + len) * 0.1);
  const at = (x, y) => [x, y, elev(x, y)];
  const nodes = [at(0, 400), at(0, 0), at(0, -len), at(0, -len - 400), at(width, 0), at(width, -len)];
  const edges = [[0, 1, 'p', 0], [1, 2, 'x', -1], [2, 3, 'p', 1], ...(detour ? [[1, 4, 'p', 3], [4, 5, 'p', 2], [5, 2, 'p', 2]] : [])].map(([a, b, k, r]) => ({
    a, b, k, r, bi: false, ...(k === 'x' && ok ? { ok } : {}), len: Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]), pts: [...nodes[a].slice(0, 2), ...nodes[b].slice(0, 2)] }));
  const trails = [...names, 'Way Round', 'Way Round'].map((name, id) => ({ id, name, d: [level, level, detourLevel, firstLevel][id] }));
  const R = { trails, lifts: [], pois: [], graph: { nodes, edges } };
  return { R, router: new Router(R, geo ? { elev } : null) };
}
const slope = (deg) => (s) => s * Math.tan((deg * Math.PI) / 180);
const upTo = (maxDiff) => ({ maxDiff, closed: new Set() });
const go = (h, maxDiff) => h.router.route({ node: 0 }, { node: 3 }, upTo(maxDiff));
const kinds = (r) => r.steps.map((s) => s.kind);

describe('a long made-up ski join counts with its own steepness (#657)', () => {
  const steep = hill(200, slope(30));
  it('is left out for a skier whose level it is above', () => {
    expect(go(steep, 0)).toMatchObject({ ok: false, reason: 'no_route' });
    expect(go(steep, 1)).toMatchObject({ ok: false, reason: 'no_route' });
  });
  it('is used by a skier who can ski it, as a step of its own', () => {
    const r = go(steep, 2);
    expect(kinds(r)).toEqual(['ski', 'join', 'ski']);
    expect(r.steps[1]).toMatchObject({ d: 2, over: false });
    expect(r.steps[0].dist).toBeCloseTo(400, 0);
    expect(r.over).toEqual([]);
  });
  it('is judged by its steepest part, not by the height of its two ends', () => {
    // 200 m that fall 40 m in all (11 degrees), 30 of them over a 45 m bank
    const bank = hill(200, (s) => (s < 100 ? s * 0.06 : s < 145 ? 6 + (s - 100) * (30 / 45) : 36 + (s - 145) * 0.07));
    expect(go(bank, 1).ok).toBe(false);
    expect(go(bank, 2).ok).toBe(true);
  });
  it('is judged by the heights of its ends where the terrain is not loaded', () => {
    const flat = hill(200, slope(30), { geo: false });
    expect(go(flat, 1).ok).toBe(false);
    expect(go(flat, 2).ok).toBe(true);
  });
  it('still leads down, with the warning, someone whose only way is on runs that are as hard as it is', () => {
    const r = go(hill(200, slope(30), { level: 2 }), 1);
    expect(kinds(r)).toEqual(['ski', 'join', 'ski']);
    expect(r.over).toHaveLength(3);
  });
  it('someone standing on one is started from the nearest run instead', () => {
    const r = steep.router.route({ x: 0, y: -150 }, { node: 3 }, upTo(0));
    expect(r.ok).toBe(true);
    expect(kinds(r)).toEqual(['offwalk', 'ski']);
  });
});

describe('a long blue ski join and a green skier (#657)', () => {
  // as at Bansko (286 m) and Hintertux (two pieces of one run): green runs, joined by ground just over the green 14 degrees
  const blue = (len, more) => go(hill(len, slope(18), more), 0);
  it('stays open up to 300 m, with the warning', () => {
    const r = blue(295);
    expect(kinds(r)).toEqual(['ski', 'join', 'ski']);
    expect(r.over.map((s) => s.kind)).toEqual(['join']);
  });
  it('is closed beyond 300 m', () => {
    expect(blue(305)).toMatchObject({ ok: false, reason: 'no_route' });
  });
  it('is open at any length between two pieces of the same named run, not between two without a name', () => {
    expect(blue(400, { names: ['Upper', 'Upper'] }).ok).toBe(true);
    expect(blue(400, { names: ['', ''] }).ok).toBe(false);
  });
  it('is closed when 50 m of it are steeper than blue, whatever the average', () => {
    // 250 m; the 50 m in the middle at the given steepness, the rest at 6 %
    const bank = (deg) => hill(250, (s) => 0.06 * s + Math.min(50, Math.max(0, s - 100)) * (Math.tan((deg * Math.PI) / 180) - 0.06));
    expect(go(bank(21), 0).ok).toBe(true);
    expect(go(bank(24), 0).ok).toBe(false);
    expect(go(hill(250, slope(24), { names: ['Upper', 'Upper'] }), 0).ok).toBe(false);
  });
  it('is not chosen where a green way round is there', () => {
    const r = blue(200, { detour: true, width: 200 });
    expect(r.steps.map((s) => s.name)).toEqual(['Upper', 'Way Round', 'Lower']);
    expect(r.over).toEqual([]);
  });
});

describe('a link of our own that a resort map confirms (config links_confirmed, #657)', () => {
  const ways = (h, ok) => [0, 1, 2, 3].map((max) => go(hill(...h, { ok }), max).ok);
  const steep = [200, slope(30)], cliff = [200, slope(37)], ridge = [200, (s) => 0.1 * s - 70 * Math.sin((Math.PI * s) / 200)];
  it('is not closed for its steepness, and keeps the warning above the limit', () => {
    expect(ways(steep)).toEqual([false, false, true, true]);
    expect(ways(steep, 1)).toEqual([true, true, true, true]);
    const r = go(hill(...steep, { ok: 1 }), 1);
    expect(kinds(r)).toEqual(['ski', 'join', 'ski']);
    expect(r.over.map((s) => s.kind)).toEqual(['join']);
    expect(go(hill(...steep, { ok: 1 }), 2).over).toEqual([]);
  });
  it('is not closed, nor told as a walk, for a climb the terrain reads on the way', () => {
    expect(ways(ridge)).toEqual([false, false, false, false]);
    expect(ways(ridge, 1)).toEqual([true, true, true, true]);
    expect(kinds(go(hill(...ridge, { ok: 1 }), 3))).toEqual(['ski', 'join', 'ski']);
  });
  it('stays closed to everyone over 35 degrees on average, unless its entry says so', () => {
    expect(ways(cliff, 1)).toEqual([false, false, false, false]);
    expect(ways(cliff, 2)).toEqual([true, true, true, true]);
    expect(go(hill(...cliff, { ok: 2 }), 1).over.map((s) => s.kind)).toEqual(['join']);
  });
  it('is no way back up', () => {
    const up = (ok) => hill(200, slope(30), { ok }).router.route({ node: 3 }, { node: 0 }, upTo(3)).ok;
    expect(up(1)).toBe(up());
  });
  it('gives way to a way round within the limit', () => {
    const r = go(hill(...steep, { ok: 1, detour: true, width: 200 }), 1);
    expect(r.steps.map((s) => s.name)).toEqual(['Upper', 'Way Round', 'Lower']);
  });
});

describe('a join with a level given by hand (config join_levels, #657)', () => {
  const given = (len, deg, d, change = {}) => {
    const h = hill(len, slope(deg));
    Object.assign(h.R.graph.edges.find((e) => e.k === 'x'), { d }, change);
    return new Router(h.R, { elev: (x, y) => (y >= 0 ? 1000 + y * 0.1 : y >= -len ? 1000 + y * Math.tan((deg * Math.PI) / 180) : 1000 - len * Math.tan((deg * Math.PI) / 180) + (y + len) * 0.1) });
  };
  const down = (r, max) => r.route({ node: 0 }, { node: 3 }, upTo(max));
  it('counts with that level where the terrain looks easier', () => {
    expect(down(given(200, 5, undefined), 0).ok).toBe(true);
    expect(down(given(200, 5, 3), 2).ok).toBe(false);
    expect(down(given(200, 5, 3), 3).steps[1]).toMatchObject({ kind: 'join', d: 3 });
  });
  it('never becomes easier than the terrain', () => {
    expect(down(given(200, 30, 0), 1).ok).toBe(false);
  });
  it('counts on a short join too, with the warning', () => {
    const r = down(given(20, 5, 3), 1);
    expect(r.ok).toBe(true);
    expect(r.over).toHaveLength(1);
    expect(r.over[0].lvl).toBe(3);
  });
  // until the app reads a level on the join itself, live maps carry it as a nameless run of one point with "join"
  it('reads the one-point runs of the live maps as the same thing', () => {
    const h = hill(200, slope(5)), e = h.R.graph.edges.find((x) => x.k === 'x');
    h.R.trails.push({ id: h.R.trails.length, name: null, d: 3, len: 200, pts: [0, 0], join: 'only carries the level' });
    Object.assign(e, { k: 'p', r: h.R.trails.length - 1 });
    const before = JSON.stringify(h.R), elev = (x, y) => (y >= 0 ? 1000 + y * 0.1 : y >= -200 ? 1000 + y * Math.tan(5 * Math.PI / 180) : 982.5 + (y + 200) * 0.1);
    const live = new Router(h.R, { elev }), own = given(200, 5, 3);
    expect(down(live, 2)).toEqual(down(own, 2));
    expect(kinds(down(live, 3))).toEqual(['ski', 'join', 'ski']);
    expect(down(live, 3).steps[1]).toMatchObject({ d: 3, lvl: 3, over: false });
    expect(JSON.stringify(h.R)).toBe(before);   // the map itself is left as it is
  });
  it('says so where the map build looks for it (tools/join_edits.py)', () => {
    expect(readFileSync(new URL('../src/routing.js', import.meta.url), 'utf8')).toContain('join_levels');
  });
  it('counts on the way down only, whichever way round the join is stored', () => {
    const up = given(60, 5, 3, { bi: true }), e = up.edges.find((x) => x.k === 'x');
    expect(up._join(e)).toMatchObject({ fall: 3, rise: 0 });
    const turned = given(60, 5, 3, { bi: true, a: 2, b: 1, pts: [0, -60, 0, 0] });
    expect(turned._join(turned.edges.find((x) => x.k === 'x'))).toMatchObject({ fall: 0, rise: 3 });
  });
});

describe('a short steep ski join, as where a lift ends beside its run (#657)', () => {
  it('is used when there is no other way, with the warning for ground above the limit', () => {
    const h = hill(60, slope(30)), r = go(h, 1);
    expect(kinds(r)).toEqual(['ski', 'join', 'ski']);
    expect(r.over.map((s) => s.kind)).toEqual(['join']);
    const w = overWarning({ ...h.R, sources: {} }, r, 1, (m) => `${Math.round(m)} m`);
    expect(w.text).toContain('60 m above your limit: short link off the marked runs (Black)');
  });
  it('is never used, warning or not, when it averages over 35 degrees, the most a black run has', () => {
    for (const maxDiff of [0, 1, 2, 3]) expect(go(hill(60, slope(37)), maxDiff)).toMatchObject({ ok: false, reason: 'no_route' });
    expect(go(hill(60, slope(34)), 1).ok).toBe(true);
  });
  it('gives way to a longer way round within the limit', () => {
    const r = go(hill(60, slope(30), { detour: true }), 1);
    expect(r.steps.map((s) => s.name)).toEqual(['Upper', 'Way Round', 'Lower']);
    expect(r.over).toEqual([]);
  });
});

describe('a ski join against a run above the limit (#657)', () => {
  const names = (r) => r.steps.map((s) => s.name), up20 = (s) => -s * 0.2;   // up20: a gentle walk
  it('a join is taken when it is no harder than the run it avoids', () => {
    const r = go(hill(60, slope(18), { detour: true, width: 200, detourLevel: 1 }), 0);
    expect(names(r)).toEqual(['Upper', null, 'Lower']);
    expect(r.over.map((s) => s.kind)).toEqual(['join']);
    expect(names(go(hill(60, slope(30), { level: 1, detour: true, width: 200, detourLevel: 2 }), 0))).toEqual(['Upper', null, 'Lower']);
    // 60 m of black join or 140 m of black run (one name throughout, so that nobody cuts across between them)
    const near = hill(60, slope(30), { names: ['Way Round', 'Way Round'], detour: true, width: 40, detourLevel: 2 });
    expect(kinds(go(near, 0))).toContain('join');
  });
  it('a harder join is not taken to save metres of an easier run', () => {
    for (const deg of [30, 34.5]) {   // black ground, as at Corvatsch and Zinken, against 460 m of blue
      const r = go(hill(60, slope(deg), { detour: true, width: 200, detourLevel: 1 }), 0);
      expect(names(r)).toContain('Way Round');
      expect(kinds(r)).not.toContain('join');
      expect(r.over.map((s) => s.lvl)).toEqual([1]);
    }
    // 148 m, 26 degrees on average, 70 m of it at 50: too steep for anyone
    const bank = hill(148, (s) => 0.05 * s + Math.min(56, Math.max(0, s - 40)) * 1.15, { detour: true, width: 100, detourLevel: 1 });
    expect(names(go(bank, 0))).toContain('Way Round');
  });
  it('a gentle walk is walked rather than a run above the limit', () => {
    const r = go(hill(100, up20, { detour: true, width: 60, detourLevel: 1 }), 0);
    expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
    expect(r.over).toEqual([]);
  });
  it('but not for a few metres less of it', () => {
    const only = (width) => go(hill(100, up20, { detour: true, width, detourLevel: 0, firstLevel: 1, names: ['Way Round', 'Way Round'] }), 0);   // one name: no cutting across
    expect(kinds(only(20))).not.toContain('walk');   // 20 m of blue, the rest green
    expect(kinds(only(60))).toContain('walk');
  });
  it('and where the join is closed to the skier, the harder run is the way', () => {
    const r = go(hill(60, slope(37), { detour: true, width: 200, detourLevel: 1 }), 0);
    expect(names(r)).toContain('Way Round');
    expect(kinds(r)).not.toContain('join');
  });
});

describe('a join that is walked and then drops steeply (#657)', () => {
  // as Southern Cross to Big Chief Bowl at Stevens Pass: 75 m, up 5 m, then down 42 m at up to 43 degrees
  const drop = (more) => hill(75, (s) => (s < 16 ? -s * 0.3 : s < 30 ? -4.8 + (s - 16) * 0.3 : -0.6 + (s - 30) * 0.94), more);
  const fmt = (m) => `${Math.round(m)} m`;
  it('keeps its level and the warning', () => {
    for (const max of [0, 1, 2]) {
      const h = drop(), r = go(h, max);
      expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
      expect(r.over.map((s) => s.kind)).toEqual(['walk']);
      expect(overWarning({ ...h.R, sources: {} }, r, max, fmt).text).toContain('75 m above your limit: walk on foot (Double black)');
    }
    expect(go(drop(), 3).over).toEqual([]);
  });
  it('gives way to a way round within the limit, and to an easier run above it', () => {
    expect(kinds(go(drop({ detour: true }), 0))).not.toContain('walk');
    expect(kinds(go(drop({ detour: true, width: 200, detourLevel: 1 }), 0))).not.toContain('walk');
  });
  it('is judged by what is skied down, not by what is climbed on foot', () => {
    const r = go(hill(40, (s) => -s * 0.4), 0);   // 22 degrees up, nothing down
    expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
    expect(r.over).toEqual([]);
  });
  it('is warned of on the way back as well', () => {
    // forwards 17 m up at 30 degrees, then 16 m gently down; backwards a gentle climb, then the 30 degrees down
    const h = hill(140, (s) => (s < 30 ? -s * 0.577 : -17.3 + (s - 30) * 0.15));
    const back = (max) => h.router.route({ node: 2 }, { node: 1 }, upTo(max));
    expect(back(1).over.map((s) => s.kind)).toEqual(['up']);
    expect(back(2).over).toEqual([]);
  });
});

describe('a walk over 700 m, longer than any hike to a bowl (#657)', () => {
  // up 12 m, level, then black ground down, as from Silver Basin at Crystal Mountain (1,218 m, up 34 m)
  const far = (more, len = 900) => hill(len, (s) => (s < 100 ? -s * 0.12 : s < len - 60 ? -12 : -12 + (s - len + 60) * 0.55), more);
  it('is used only when nothing else leads there', () => {
    expect(kinds(go(far(), 2))).toEqual(['ski', 'walk', 'ski']);
    const round = go(far({ detour: true, width: 2000, detourLevel: 3 }), 2);   // 5 km of double black, with the warning
    expect(round.steps.map((s) => s.name)).toContain('Way Round');
    expect(kinds(round)).not.toContain('walk');
  });
  it('nor when another way is only closed today', () => {
    const h = far(), n = h.R.graph.nodes;
    h.R.lifts.push({ name: 'Gondola', dur: 300 });
    h.R.graph.edges.push({ a: 1, b: 2, k: 'l', r: 0, bi: false, len: 900, pts: [...n[1].slice(0, 2), ...n[2].slice(0, 2)] });
    const r = (closed) => new Router(h.R, h.router.geo).route({ node: 0 }, { node: 3 }, { maxDiff: 3, closed: new Set(closed) });
    expect(kinds(r([]))).toEqual(['ski', 'lift', 'ski']);
    expect(r(['l0'])).toEqual({ ok: false, reason: 'no_route_closures' });
  });
  // a lift from node n back up to the top of the first run, so that whoever is at n can get out
  const lift = (h, n) => {
    const at = h.R.graph.nodes;
    h.R.lifts.push({ name: 'Gondola', dur: 300 });
    h.R.graph.edges.push({ a: n, b: 0, k: 'l', r: h.R.lifts.length - 1, bi: false, len: 900, pts: [...at[n].slice(0, 2), ...at[0].slice(0, 2)] });
    return { R: h.R, router: new Router(h.R, h.router.geo) };
  };
  it('is not offered above the limit to someone who can get out another way, not even with the warning', () => {
    const h = lift(far({ level: 2 }), 1);
    for (const max of [0, 1]) expect(go(h, max)).toMatchObject({ ok: false, reason: 'no_route' });
    expect(kinds(go(h, 2))).toEqual(['ski', 'walk', 'ski']);
    expect(kinds(go(far({ level: 2 }, 690), 1))).toEqual(['ski', 'walk', 'ski']);   // a shorter one is, between runs as hard as it
  });
  it('is offered above the limit to someone already standing where nothing else leads out, with all there is to know', () => {
    const h = lift(far({ level: 2 }), 3);   // the only lift is at the far end of the walk
    for (const from of [{ node: 0 }, { x: 0, y: 200 }]) for (const max of [0, 1]) {
      const r = h.router.route(from, { node: 3 }, upTo(max)), s = r.steps[1];
      expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
      expect(s).toMatchObject({ far: true, d: 2, over: true });
      expect(s.dist).toBeCloseTo(900, 0);
      expect(s.climb).toBeCloseTo(12, 0);
    }
  });
  it('is told with its length, climb and level, and that nobody confirmed it', () => {
    const r = go(far(), 3), s = r.steps[1];
    expect(s).toMatchObject({ kind: 'walk', far: true, d: 2, over: false });
    expect(s.dist).toBeCloseTo(900, 0);
    expect(s.climb).toBeCloseTo(12, 0);
    expect(phrase(s, (m) => `${Math.round(m)} metres`)).toBe('walk 900 metres, way not confirmed');
    expect(go(far({}, 690), 3).steps[1].far).toBeUndefined();
  });
});

describe('a way that climbs more than the skier asked for, but stays on easier ground (#657)', () => {
  // 200 m of link that climbs, against a way round above the limit
  const h = (up, width, more) => hill(200, (s) => (-s * up) / 200, { detour: true, width, detourLevel: 1, names: ['Way Round', 'Way Round'], ...more });
  it('is taken up to 50 m of climb, and the climb is told', () => {
    for (const up of [28, 36, 48]) {
      const r = go(h(up, 60), 0);
      expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
      expect(r.climb).toBeCloseTo(up, 0);
      expect(r.steps[1].climb).toBeCloseTo(up, 0);
      expect(r.over).toEqual([]);
    }
    expect(kinds(go(h(54, 60), 0))).not.toContain('walk');
  });
  it('whatever climb the skier asked for', () => {
    for (const tol of ['low', 'normal', 'high']) expect(kinds(h(36, 60).router.route({ node: 0 }, { node: 3 }, { ...upTo(0), tol }))).toContain('walk');
  });
  it('is not taken to save under 30 m above the limit, nor when the other way is within it', () => {
    expect(kinds(go(h(36, 20, { detourLevel: 0, firstLevel: 1 }), 0))).not.toContain('walk');   // 20 m of blue
    expect(kinds(go(h(36, 60, { detourLevel: 0 }), 0))).not.toContain('walk');
  });
});

describe('a walk of the map counts with the steepness of what goes down on it (#657)', () => {
  /** A green run, a walk of `len` metres that falls as h says, a green run; more: another way round. */
  const path = (len, h, more) => { const x = hill(len, h, more); x.R.graph.edges[1].k = 'w'; x.R.graph.edges[1].bi = true; return { R: x.R, router: new Router(x.R, x.router.geo) }; };
  const walked = (h, max) => { const r = go(h, max); expect(kinds(r)).toEqual(['ski', 'walk', 'ski']); return r; };
  it('has the level and the warning, and stays open however steep it is', () => {
    for (const [deg, lvl] of [[10, 0], [18, 1], [30, 2], [40, 3], [50, 4]]) for (const max of [0, 1, 2, 3]) {
      const r = walked(path(200, slope(deg)), max);
      expect(r.over.map((s) => s.kind)).toEqual(lvl > max ? ['walk'] : []);
    }
    const h = path(200, slope(30)), r = go(h, 1);
    expect(r.steps[1]).toMatchObject({ d: 2, over: true });
    expect(overWarning({ ...h.R, sources: {} }, r, 1, (m) => `${Math.round(m)} m`).text).toContain('200 m above your limit: walk on foot (Black)');
  });
  it('counts only the metres that are steep', () => {
    // as the path through Mürren: 800 m, level but for 48 m at 18 degrees, against a way round with more of blue run
    const steep = (s) => Math.min(48, Math.max(0, s - 400)) * Math.tan((18 * Math.PI) / 180);
    for (const more of [{}, { detour: true, width: 100, detourLevel: 1 }]) {
      const h = path(800, steep, more), r = walked(h, 0);
      expect(r.steps[1].dist).toBeCloseTo(800, 0);
      expect(r.hard[0]).toBeGreaterThan(40);
      expect(r.hard[0]).toBeLessThan(80);
      expect(r.hard[1]).toBe(0);
      expect(overWarning({ ...h.R, sources: {} }, r, 0, (m) => (m > 40 && m < 80 ? 'right' : `${m} m`)).text).toContain('right above your limit: walk on foot (Blue)');
    }
    // 48 m of blue on the path against 20 m of blue run
    expect(kinds(go(path(800, steep, { detour: true, width: 20, detourLevel: 0, firstLevel: 1 }), 0))).not.toContain('walk');
  });
  it('gives way to a way round within the limit', () => {
    expect(kinds(go(path(200, slope(30), { detour: true }), 1))).not.toContain('walk');
  });
  it('is judged by what goes down, not by the climb', () => {
    const up = path(60, (s) => -s * 0.5), r = walked(up, 0);
    expect(r.over).toEqual([]);
    const back = up.router.route({ node: 2 }, { node: 1 }, upTo(0));   // 27 degrees down
    expect(back.over.map((s) => [s.kind, s.lvl])).toEqual([['walk', 2]]);
  });
  it('is judged along its bends, not between its ends', () => {
    const h = path(200, slope(30)), e = h.R.graph.edges[1], pts = [];
    // zigzags: 200 m down the slope in 40 turns of 100 m
    for (let i = 0; i <= 40; i++) pts.push(i % 2 ? 100 : 0, -5 * i);
    e.pts = pts; e.len = 40 * Math.hypot(100, 5);
    expect(go({ R: h.R, router: new Router(h.R, h.router.geo) }, 0).over).toEqual([]);
  });
  it('is not judged when it is only a few steps long', () => {
    expect(walked(path(18, slope(30)), 0).over).toEqual([]);
  });
});

describe('only the part of a walk that is still ahead counts (#657)', () => {
  // 200 m, level but for a bank between 100 and 148 m
  const path = (deg) => { const x = hill(200, (s) => Math.min(48, Math.max(0, s - 100)) * Math.tan((deg * Math.PI) / 180)); x.R.graph.edges[1].k = 'w'; x.R.graph.edges[1].bi = true; return new Router(x.R, x.router.geo); };
  const from = (deg, s) => path(deg).route({ x: 0, y: -s }, { node: 3 }, upTo(0));
  it('all of the steep part for someone who stands just before it', () => {
    const whole = path(30).route({ node: 0 }, { node: 3 }, upTo(0)).hard[0];
    expect(whole).toBeGreaterThan(40);
    expect(from(30, 70).hard[0]).toBeCloseTo(whole, 0);
    expect(from(-30, 70).steepUp).toBeCloseTo(path(-30).route({ node: 0 }, { node: 3 }, upTo(0)).steepUp, 0);
  });
  it('nothing for someone who has passed it, or who stops before it', () => {
    expect(from(30, 175)).toMatchObject({ over: [], steepUp: 0 });
    expect(from(-30, 175)).toMatchObject({ over: [], steepUp: 0 });
    expect(path(30).route({ node: 0 }, { x: 0, y: -60 }, upTo(0)).over).toEqual([]);
    expect(path(-30).route({ node: 3 }, { x: 0, y: -170 }, upTo(0)).over).toEqual([]);
  });
  it('nor is a stretch counted as down and as up at the bottom of a dip', () => {
    const dip = hill(120, (s) => Math.min(s, 120 - s) * Math.tan(Math.PI / 6)); dip.R.graph.edges[1].k = 'w'; dip.R.graph.edges[1].bi = true;
    const r = new Router(dip.R, dip.router.geo).route({ node: 0 }, { node: 3 }, upTo(0));
    expect(r.hard[0]).toBeGreaterThan(50);
    expect(r.steepUp).toBeGreaterThan(50);
    expect(r.hard[0] + r.steepUp).toBeLessThanOrEqual(120.01);
  });
  it('nor is the climb of a join told as steep when all of the join is told as above the limit', () => {
    const r = go(hill(100, (s) => (s < 30 ? -s * 0.5 : -15 + (s - 30) * 0.6)), 1);
    expect(r.steps[1]).toMatchObject({ kind: 'walk', over: true, steepUp: 0 });
    expect(r.hard[0]).toBeCloseTo(100, 0);
  });
});

describe('a steep climb on foot is said in plain words (#657)', () => {
  const path = (len, h) => { const x = hill(len, h); x.R.graph.edges[1].k = 'w'; x.R.graph.edges[1].bi = true; return new Router(x.R, x.router.geo); };
  const walk = (len, deg, max = 0) => path(len, (s) => -slope(deg)(s)).route({ node: 0 }, { node: 3 }, upTo(max));
  const metres = (m) => `${Math.round(m)} m`;
  it('with the length of what climbs steeper than a blue run, for every skier', () => {
    for (const max of [0, 1, 2, 3]) {
      const r = walk(60, 30, max);
      expect(r.steps[1].kind).toBe('walk');
      expect(r.steps[1].steepUp).toBeCloseTo(60, 0);
      expect(climbWarning(r, metres)).toEqual({ title: 'Steep climb on foot', text: 'This way includes 60 m of steep climbing on foot.' });
    }
  });
  it('is not called above the limit', () => {
    expect(walk(60, 30).over).toEqual([]);
  });
  it('is not said of a gentle climb, of a walk down, or of a few steps', () => {
    for (const r of [walk(60, 18), walk(60, -30, 3), walk(18, 30)]) {
      expect(r.steepUp).toBe(0);
      expect(climbWarning(r, metres)).toBe(null);
    }
  });
  it('counts only the steep metres, and follows the direction walked', () => {
    // 200 m: level, but for 48 m up at 30 degrees
    const router = path(200, (s) => -Math.min(48, Math.max(0, s - 100)) * Math.tan(Math.PI / 6));
    const there = router.route({ node: 0 }, { node: 3 }, upTo(0)), back = router.route({ node: 2 }, { node: 1 }, upTo(0));
    expect(there.steepUp).toBeGreaterThan(40);
    expect(there.steepUp).toBeLessThan(80);
    expect(back.steepUp).toBe(0);
  });
  it('is said of a made-up join that is climbed on foot too', () => {
    const r = go(hill(40, (s) => -s * 0.45), 0);   // 24 degrees
    expect(r.steps[1].kind).toBe('walk');
    expect(r.steepUp).toBeCloseTo(40, 0);
  });
  it('is spoken with the step', () => {
    const say = (s) => phrase({ kind: 'walk', dist: 60, ...s }, (m) => `${m} metres`);
    expect(say({ steepUp: 60 })).toBe('walk 60 metres, a steep climb');
    expect(say({ steepUp: 0 })).toBe('walk 60 metres');
  });
});

describe('a made-up walk across a steep slope (#657)', () => {
  /** Two green runs joined by a walk of `len` metres that keeps its height, on ground that falls to the side. */
  const face = (len, deg, { mapped = false, fall = 0, round = false } = {}) => {
    const h = hill(len, (s) => s * Math.tan((fall * Math.PI) / 180), { detour: round, width: 150 }), e = h.R.graph.edges[1], flat = h.router.geo.elev;
    e.k = 'w'; e.bi = true;
    if (mapped) { e.pts = [0, 0, 0, -len / 2, 0, -len]; }
    return new Router(h.R, { elev: (x, y) => flat(x, y) + (y <= 0 && y >= -len ? x * Math.tan((deg * Math.PI) / 180) : 0) });
  };
  const trip = (r, max = 0) => r.route({ node: 0 }, { node: 3 }, upTo(max));
  const metres = (m) => `${Math.round(m)} m`;
  it('is told to a green and a blue skier with its length, though it keeps its height', () => {
    for (const max of [0, 1]) {
      const r = trip(face(60, 33), max);
      expect(r.steps[1].kind).toBe('walk');
      expect(r.steps[1].across).toBeCloseTo(60, 0);
      expect(acrossWarning(r, metres)).toEqual({ title: 'On foot across a steep slope', text: 'This way includes 60 m on foot across a steep slope.' });
      expect(r.over).toEqual([]);   // no run or join above the limit
    }
  });
  it('is told to a black skier only where the ground is steeper than black', () => {
    expect(trip(face(60, 33), 2).across).toBe(0);
    expect(trip(face(60, 38), 2).across).toBeCloseTo(60, 0);
    expect(trip(face(60, 38), 3).across).toBe(0);
  });
  it('is not told below 30 degrees', () => {
    const r = trip(face(60, 28));
    expect(r.across).toBe(0);
    expect(acrossWarning(r, metres)).toBe(null);
  });
  it('is not told of a path of the map, which is cut into the slope', () => {
    expect(trip(face(60, 38, { mapped: true })).across).toBe(0);
  });
  it('is told both ways round', () => {
    expect(face(60, 33).route({ node: 2 }, { node: 1 }, upTo(0)).across).toBeCloseTo(60, 0);
  });
  it('is not told twice: what falls or climbs steeply is told as that', () => {
    const down = trip(face(60, 33, { fall: 30 })), up = trip(face(60, 33, { fall: -30 }));
    expect(down.over).toHaveLength(1);
    expect(down.across).toBe(0);
    expect(up.steepUp).toBeCloseTo(60, 0);
    expect(up.across).toBe(0);
  });
  it('is left for a way round that is a little longer', () => {
    expect(kinds(trip(face(60, 20, { round: true })))).toContain('walk');
    expect(kinds(trip(face(60, 33, { round: true })))).not.toContain('walk');
  });
  it('is judged from 20 m on, a mapped path and a ski join from 25 m', () => {
    expect(trip(face(22, 33)).across).toBeCloseTo(22, 0);
    expect(trip(face(18, 38)).across).toBe(0);
    expect(trip(face(22, 0, { fall: 36 })).over).toHaveLength(1);
    expect(trip(face(22, 0, { fall: 36, mapped: true })).over).toHaveLength(0);
  });
  it('is not told of the part inside a building, as between two lifts of one station', () => {
    const station = (y0, y1) => { const r = face(60, 33); r.resort.buildings = [{ pts: [-10, y0, 10, y0, 10, y1, -10, y1] }]; return trip(r).across; };
    expect(station(5, -65)).toBe(0);
    expect(station(5, -30)).toBeCloseTo(30, 0);
    expect(station(300, 200)).toBeCloseTo(60, 0);
  });
  it('of 20 to 25 m is told only where it falls steeper than a blue run', () => {
    expect(trip(face(22, 0, { fall: 18 })).over).toHaveLength(0);
    expect(trip(face(22, 0, { fall: 26 })).over).toHaveLength(1);
    expect(trip(face(30, 0, { fall: 18 })).over).toHaveLength(1);
  });
  it('of 20 to 25 m is told to a blue skier only from 30 degrees, down, up or across', () => {
    const walk = (fall, deg, max) => { const r = trip(face(22, deg, { fall }), max); return [r.over.length > 0, r.steepUp > 0, r.across > 0]; };
    expect(walk(26, 0, 0)).toEqual([true, false, false]);
    expect(walk(26, 0, 1)).toEqual([false, false, false]);
    expect(walk(32, 0, 1)).toEqual([true, false, false]);
    expect(walk(-26, 0, 0)).toEqual([false, true, false]);
    for (const max of [1, 2, 3]) expect(walk(-26, 0, max)).toEqual([false, false, false]);
    expect(walk(-32, 0, 1)).toEqual([false, true, false]);
    expect(walk(0, 32, 1)).toEqual([false, false, true]);
    for (const fall of [26, -26]) expect(walk(fall, 24, 1)).toEqual([false, false, true]);   // 33 degrees across, though it falls or climbs gently
    expect(trip(face(30, 0, { fall: 26 }), 1).over).toHaveLength(1);
  });
  it('is spoken with the step', () => {
    const say = (s) => phrase({ kind: 'walk', dist: 60, steepUp: 0, ...s }, (m) => `${m} metres`);
    expect(say({ across: 60 })).toBe('walk 60 metres, across a steep slope');
    expect(say({ across: 0 })).toBe('walk 60 metres');
  });
});

describe('a walk through a tunnel (config tunnels, #657)', () => {
  /** Two green runs joined by a walk of 120 m, with the slope of the hill above it: along the walk and to its side. */
  const under = (fall, side, tunnel, mapped = false) => {
    const h = hill(120, (s) => s * Math.tan((fall * Math.PI) / 180)), e = h.R.graph.edges[1], flat = h.router.geo.elev;
    Object.assign(e, { k: 'w', bi: true }, tunnel && { tunnel: true });
    if (mapped) e.pts = [0, 0, 0, -60, 0, -120];
    return new Router(h.R, { elev: (x, y) => flat(x, y) + (y <= 0 && y >= -120 ? x * Math.tan((side * Math.PI) / 180) : 0) });
  };
  const told = (router, from, to, max) => { const r = router.route({ node: from }, { node: to }, upTo(max)); expect(r.steps.some((s) => s.kind === 'walk')).toBe(true); return [r.over.length > 0, r.steepUp > 0, r.across > 0]; };
  it('gets no notice for the hill above it: not down, not up, not across, for any skier and either way', () => {
    for (const [fall, side] of [[40, 0], [-40, 0], [0, 40]]) for (const mapped of [false, true]) for (const max of [0, 1, 2, 3]) {
      const r = under(fall, side, true, mapped);
      expect(told(r, 0, 3, max)).toEqual([false, false, false]);
      expect(told(r, 2, 1, max)).toEqual([false, false, false]);
    }
    expect(told(under(40, 0, false), 0, 3, 0)).toEqual([true, false, false]);
    expect(told(under(-40, 0, false), 0, 3, 0)).toEqual([false, true, false]);
    expect(told(under(0, 40, false), 0, 3, 0)).toEqual([false, false, true]);
  });
});

describe('a place without a way out (#657)', () => {
  // as Deepwater Bowl at Big Sky: the only way on from the lower run is a link that is closed
  const bowl = (deg) => {
    const h = hill(200, slope(deg)), n = h.R.graph.nodes;
    h.R.lifts.push({ name: 'Chair', dur: 300 }, { name: 'Bowl Chair', dur: 300 });
    const l = (a, b, r) => ({ a, b, k: 'l', r, bi: false, len: 500, pts: [...n[a].slice(0, 2), ...n[b].slice(0, 2)] });
    h.R.graph.edges.push(l(3, 2, 0), l(3, 0, 1));
    return { R: h.R, router: new Router(h.R, h.router.geo) };
  };
  it('is told when it is the goal', () => {
    const h = bowl(37), to = (place, max, closed = []) => h.router.route({ node: 0 }, place, { maxDiff: max, closed: new Set(closed) });
    for (const max of [0, 1, 2, 3]) {
      expect(to({ node: 1 }, max)).toMatchObject({ ok: true, noWayOut: true });
      expect(to({ x: 0, y: 100 }, max)).toMatchObject({ ok: true, noWayOut: true });
    }
    expect(deadEndWarning(to({ node: 1 }, 3)).title).toBe('Check the way back first');
    expect(deadEndWarning(h.router.route({ node: 2 }, { node: 3 }, upTo(3)))).toBe(null);
    expect(h.router.route({ node: 2 }, { x: 0, y: -400 }, upTo(0)).noWayOut).toBe(false);
  });
  it('depends on what the skier may use', () => {
    const h = bowl(30), out = (max) => h.router.route({ node: 0 }, { node: 1 }, upTo(max)).noWayOut;
    expect([0, 1, 2, 3].map(out)).toEqual([true, true, false, false]);
  });
  it('a walk over 700 m within the limit is a way out, one above it is not', () => {
    const up = hill(900, (s) => (s < 100 ? -s * 0.12 : s < 840 ? -12 : -12 + (s - 840) * 0.55));
    up.R.lifts.push({ name: 'Chair', dur: 300 });
    up.R.graph.edges.push({ a: 3, b: 0, k: 'l', r: 0, bi: false, len: 900, pts: [0, -1300, 0, 400] });
    const r = new Router(up.R, up.router.geo);
    expect([0, 1, 2, 3].map((max) => r.route({ node: 0 }, { node: 1 }, upTo(max)).noWayOut)).toEqual([true, true, false, false]);
  });
  it('is a matter of the map, not of what is closed today', () => {
    const h = bowl(10);
    expect(h.router.route({ node: 0 }, { node: 1 }, { maxDiff: 3, closed: new Set(['l0', 'l1', 't1']) }).noWayOut).toBe(false);
  });
  it('is not picked as a meeting point while there is another', () => {
    const h = bowl(37);
    h.R.pois.push({ name: 'Bowl Hut', kind: 'lodge', n: 1 }, { name: 'Base Lodge', kind: 'lodge', n: 3 });
    expect(suggestMeetingPoint(h.router, { node: 2 }, null, upTo(3)).poi.name).toBe('Base Lodge');
    expect(suggestMeetingPoint(h.router, { node: 0 }, null, upTo(3)).poi.name).toBe('Bowl Hut');   // nothing else within reach
    // a quick lift to the hut, so that it is the nearer of the two
    h.R.lifts.push({ name: 'Hut Lift', dur: 1 });
    h.R.graph.edges.push({ a: 2, b: 1, k: 'l', r: 2, bi: false, len: 200, pts: [0, -200, 0, 0] });
    h.R.pois[1].kind = 'food';
    expect(suggestMeetingPoint(new Router(h.R, h.router.geo), { node: 2 }, null, { ...upTo(3), waits: { 2: 0 } }).poi.name).toBe('Base Lodge');
  });
});

describe('the warning when a route starts with a join above the limit (#657)', () => {
  it('does not say that the skier is on a harder trail already', () => {
    const h = hill(60, slope(30), { level: 1 }), r = h.router.route({ node: 1 }, { node: 3 }, upTo(0));
    expect(r.steps.map((s) => s.kind)).toEqual(['join', 'ski']);
    const w = overWarning({ ...h.R, sources: {} }, r, 0, (m) => `${Math.round(m)} m`);
    expect(w.text).not.toMatch(/on a harder trail now|gets you off/);
    expect(w.text).toContain('short link off the marked runs (Black)');
  });
});

describe('a made-up ski join that climbs is not skiing (#657)', () => {
  const hump = (top) => (s) => (s < 100 ? s * 0.1 : s < 150 ? 10 - (s - 100) * (top / 50) : 10 - top + (s - 150) * ((top + 10) / 150));
  it('becomes a walk when the climb is short', () => {
    const r = go(hill(300, hump(12)), 3);
    expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
    expect(r.climb).toBeGreaterThan(10);
    expect(r.walk).toHaveLength(1);
  });
  it('is a walk along a ridge into a bowl too, as at Breckenridge (332 m, climbs 40 m)', () => {
    const r = go(hill(332, (s) => (s < 200 ? -s * 0.2 : -40 + (s - 200) * 0.3)), 3);
    expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
    expect(r.climb).toBeCloseTo(40, 0);
  });
  it('is a short steep walk up between two lift stations, as at Zermatt (Rote Nase to Hohtälli, 40 m, climbs 16 m)', () => {
    const r = go(hill(40, (s) => -s * 0.4), 0);
    expect(kinds(r)).toEqual(['ski', 'walk', 'ski']);
    expect(go(hill(80, (s) => -s * 0.4), 0).ok).toBe(false);   // 32 m up as steep as that is not
  });
  it('is not used when it climbs further than a hike to a bowl, or over ground steeper than its runs', () => {
    expect(go(hill(900, (s) => (s < 400 ? -s * 0.2 : -80 + (s - 400) * 0.3)), 3)).toMatchObject({ ok: false, reason: 'no_route' });   // climbs 80 m
    expect(go(hill(251, (s) => (s < 100 ? -s * 0.23 : -23 + (s - 100) * 0.65)), 1)).toMatchObject({ ok: false, reason: 'no_route' });   // Ried at Kronplatz
  });
  it('is not a free way back over a rise either', () => {
    const h = hill(300, (s) => (s < 150 ? -s * 0.2 : -30 + (s - 150) * 0.2));   // level ends, a 30 m rise between them
    expect(h.router.leg(h.router.edges.find((e) => e.k === 'x'), true, 300, upTo(3)).up).toBeCloseTo(30, 0);
  });
});

describe('how a ski join is told (#657)', () => {
  it('a gentle one over 50 m is a step of its own', () => {
    expect(kinds(go(hill(100, slope(6)), 0))).toEqual(['ski', 'join', 'ski']);
  });
  it('the few metres between a lift or run end and the next run are not', () => {
    const r = go(hill(30, slope(6)), 0);
    expect(kinds(r)).toEqual(['ski', 'ski']);
    expect(r.steps[0].dist).toBeCloseTo(430, 0);
  });
  it('is spoken in plain words', () => {
    expect(phrase({ kind: 'join', dist: 100 }, (m) => `${m} metres`)).toBe('short link off the marked runs, 100 metres');
  });
});

describe('one rule in both languages (#657)', () => {
  // tests/fixtures/join-profiles.json: ground (metres along, height) and what an expert may do with it. tools/test_joins.py
  // checks tools/joins.py and tools/check_connections.py against the same file.
  for (const p of JSON.parse(readFileSync('tests/fixtures/join-profiles.json', 'utf8'))) {
    it(p.what, () => {
      const at = (s) => { const i = Math.max(1, p.ground.findIndex(([x]) => x >= s)), [x0, z0] = p.ground[i - 1], [x1, z1] = p.ground[i]; return z0 + ((z1 - z0) * (s - x0)) / (x1 - x0); };
      const len = p.ground.at(-1)[0], { router } = hill(len, (s) => at(0) - at(s), { ok: p.ok });
      const e = router.edges.find((x) => x.k === 'x');
      if (p.bi) e.bi = true;
      const f = router.leg(e, false, e.len, { ...upTo(3), farWalks: true }), b = router.leg(e, true, e.len, { ...upTo(3), farWalks: true });
      expect(f ? (f.foot ? 'walk' : 'ski') : 'closed').toBe(p.forward);
      if (p.back === null) expect(b).toBe(null);
      else expect(b?.up).toBeCloseTo(p.back, 0);
    });
  }
});

describe('the directions stay quick on a big map (#657)', () => {
  // Zermatt took 520 ms a route for a green skier (43 before the joins were judged): every way with ground above the limit
  // was searched again three times over, even where no easier way exists.
  const lift = { trails: [{ id: 0, name: 'Face', d: 2 }], lifts: [{ id: 0, name: 'Chair', dur: 600 }], pois: [], graph: { nodes: [[0, 0, 1000], [0, 900, 1300]], edges: [
    { a: 0, b: 1, k: 'l', r: 0, bi: false, len: 948, pts: [0, 0, 0, 900] }, { a: 1, b: 0, k: 'p', r: 0, bi: false, len: 948, pts: [0, 900, 0, 0] }] } };
  const searches = (router, from, to, maxDiff) => {
    const kinds = [], real = router._route;
    router._route = function (f, t, o, ...rest) { kinds.push(rest[0] + (o.easyJoins ? '+joins' : '') + (o.climb ? '+climb' : '')); return real.call(this, f, t, o, ...rest); };
    const r = router.route(from, to, upTo(maxDiff));
    return { r, kinds };
  };
  it('does not look for an easier way where there is none', () => {
    const { r, kinds } = searches(new Router(lift), { node: 1 }, { node: 0 }, 0);
    expect(r.hard[0]).toBeCloseTo(948, 0);
    expect(kinds).toEqual(['quick', 'hard0', 'hard1']);
  });
  it('counts only metres on the snow as hard ground, not the rest of a lift ride', () => {
    const r = new Router(lift)._route({ lift: 0, frac: 0 }, { node: 0 }, upTo(0), 'hard0');
    expect(r.hard).toBeCloseTo(948, 0);
  });
});

describe('is a stretch above the limit (Router.over)', () => {
  const x = (h) => [h.router, h.router.edges.find((e) => e.k === 'x')];
  it('a made-up join counts with the level it has, from the ground or given by hand', () => {
    const [r, e] = x(hill(200, slope(30)));
    expect(r.over(e, upTo(1))).toBe(true);
    expect(r.over(e, upTo(2))).toBe(false);
    const [g, f] = x(hill(200, slope(4)));
    expect(g.over(f, upTo(0))).toBe(false);
    f.d = 3;
    delete f.join;
    expect(g.over(f, upTo(2))).toBe(true);
  });
});
