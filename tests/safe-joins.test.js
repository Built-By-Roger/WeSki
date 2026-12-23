import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';
import { phrase } from '../src/voice.js';
import { overWarning } from '../src/routesteps.js';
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
  it('nor when it climbs more than the skier asked for', () => {
    const h = hill(100, up20, { detour: true, width: 60, detourLevel: 1 });   // climbs 20 m
    const tol = (name) => h.router.route({ node: 0 }, { node: 3 }, { ...upTo(0), tol: name });
    expect(tol('normal').climb).toBeCloseTo(20, 0);
    expect(tol('low').climb).toBe(0);
    expect(names(tol('low'))).toContain('Way Round');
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
      expect(overWarning({ ...h.R, sources: {} }, r, max, fmt).text).toContain('75 m above your limit: short link off the marked runs (Double black)');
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
  it('is never offered to a skier whose limit it is above, not even with the warning', () => {
    for (const max of [0, 1]) expect(go(far({ level: 2 }), max)).toMatchObject({ ok: false, reason: 'no_route' });
    expect(kinds(go(far({ level: 2 }, 690), 1))).toEqual(['ski', 'walk', 'ski']);   // a shorter one is, between runs as hard as it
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
