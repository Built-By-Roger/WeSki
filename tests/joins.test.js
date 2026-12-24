// #657: a made-up ski join (where a run stops short of the next run or lift) is measured on the terrain and never
// skied as if it were a listed run.
import { describe, it, expect } from 'vitest';
import { Router, joinLevel, JOIN_DEG, JOIN_TELL_DEG } from '../src/routing.js';
import { overWarning } from '../src/routesteps.js';
import { Guide, phrase } from '../src/voice.js';

//   lift bottom B (0) --lift--> top T (1) --green "Top Run"--> end E (2) ==join==> J (3) --green "Home"--> B (0)
// The join E→J is `len` metres long, falling `drop` metres overall; `bump` raises its middle (a climb on the way).
function map({ len = 200, drop = 20, bump = 0, other = false } = {}) {
  const nodes = [[0, 0, 1000], [0, 3000, 1600], [0, 1500, 1300], [len, 1500, 1300 - drop]];
  const edges = [
    { a: 0, b: 1, k: 'l', r: 0, len: 3000 },
    { a: 1, b: 2, k: 'p', r: 0, len: 1500 },
    { a: 2, b: 3, k: 'x', r: -1, len, bi: false },
    { a: 3, b: 0, k: 'p', r: 1, len: 1600 },
    ...(other ? [{ a: 2, b: 0, k: 'p', r: 2, len: 2500 }] : []),
  ].map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
  const R = {
    trails: [{ id: 0, name: 'Top Run', d: 0 }, { id: 1, name: 'Home', d: 0 }, { id: 2, name: 'Long Way', d: 0 }],
    lifts: [{ id: 0, name: 'Chair', dur: 400 }], graph: { nodes, edges },
  };
  // terrain: the join falls evenly from E to J, with a bump of `bump` metres in its middle; elsewhere the node heights
  const geo = {
    elev(x, y) {
      if (Math.abs(y - 1500) < 1 && x >= 0 && x <= len) return 1300 - (drop * x) / len + bump * Math.sin((Math.PI * x) / len);
      return 1300;
    },
  };
  return { R, router: new Router(R, geo) };
}
const at = (lim) => ({ maxDiff: lim, closed: new Set(), tol: 'none' });
const deg = (rise, run) => (Math.atan(rise / run) * 180) / Math.PI;
const metres = (m) => `${Math.round(m)} m`;

describe('ski joins measured on the terrain (#657)', () => {
  it('a gentle long join is used and said as a link off the marked runs', () => {
    const { router } = map({ len: 200, drop: 20 });   // under 6 degrees
    const r = router.route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    const j = r.steps.find((s) => s.kind === 'join');
    expect(j).toBeTruthy();
    expect(Math.round(j.dist)).toBe(200);
    expect(j.over).toBe(false);
    expect(phrase(j, metres)).toBe('link 200 m off the marked runs');
  });

  it('a short gentle join is folded into the step before, as before', () => {
    const { router } = map({ len: 20, drop: 2 });
    const r = router.route({ node: 1 }, { node: 0 }, at(0));
    expect(r.steps.some((s) => s.kind === 'join')).toBe(false);
  });

  it('a join over 100 m steeper than the limit is left out for that skier, and used at a limit that allows it', () => {
    const { router } = map({ len: 200, drop: 160 });  // about 39 degrees: black
    expect(joinLevel(deg(160, 200))).toBe(2);
    expect(router.route({ node: 2 }, { node: 0 }, at(0)).ok).toBe(false);
    expect(router.route({ node: 2 }, { node: 0 }, at(1)).ok).toBe(false);
    const black = router.route({ node: 2 }, { node: 0 }, at(2));
    expect(black.ok && black.over.map((s) => s.kind)).toEqual(['join']);   // told as harder still (JOIN_TELL_DEG), and taken
    expect(router.route({ node: 2 }, { node: 0 }, at(3)).over).toEqual([]);
  });

  it('a long steep join no steeper than the runs it links counts as their level: above the limit, not left out', () => {
    // run "Home" (black) is given a line of its own that falls at 42 degrees: the 39 degree join counts black, like it
    const { R } = map({ len: 200, drop: 160 });
    R.trails[1].d = 2;
    R.trails[1].pts = [300, 1400, 300, 1200];
    const geo = (k) => ({
      elev: (x, y) => (Math.abs(y - 1500) < 1 && x >= 0 && x <= 200 ? 1300 - (160 * x) / 200 : Math.abs(x - 300) < 1 ? 1000 + k * (y - 1200) : 1300),
    });
    const r = new Router(R, geo(0.9)).route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    const j = r.steps.find((s) => s.kind === 'join');
    expect(j.over).toBe(true);
    expect(j.lvl).toBe(2);
    // the same black run, but gentle: the join is steeper than every run it links, so it is left out
    expect(new Router(R, geo(0.1)).route({ node: 2 }, { node: 0 }, at(0)).ok).toBe(false);
  });

  it('a join just steeper than its threshold, beside a run as steep as itself, counts as that run (Sölden, run 50)', () => {
    // the green run above falls at 30 degrees; the 27 degree join below it is green like it
    const { R } = map({ len: 60, drop: 31 });
    R.trails[0].pts = [0, 1600, 0, 1500];
    const geo = { elev: (x, y) => (Math.abs(y - 1500) < 1 && x >= 0 && x <= 60 ? 1300 - (31 * x) / 60 : x === 0 && y > 1500 ? 1300 + 0.58 * (y - 1500) : 1300) };
    const r = new Router(R, geo).route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    expect(r.over).toEqual([]);
  });

  it('a join filling a gap in one run counts as that run, however steep the gap reads', () => {
    // the run before and after the join is the same green run: a 39 degree gap in its line stays green
    const { R } = map({ len: 200, drop: 160 });
    R.trails[1].name = 'Top Run';
    const geo = { elev: (x, y) => (Math.abs(y - 1500) < 1 && x >= 0 && x <= 200 ? 1300 - (160 * x) / 200 : 1300) };
    const r = new Router(R, geo).route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    expect(r.over).toEqual([]);
  });

  it('… and the route takes a listed run instead when there is one', () => {
    const { router } = map({ len: 200, drop: 160, other: true });
    const r = router.route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    expect(r.steps.map((s) => s.name)).toEqual(['Long Way']);
  });

  it('an 80 m steep join from a lift top to its run is a last resort, not left out (SkiWelt, Tellerlift Salvista)', () => {
    const { router } = map({ len: 80, drop: 43 });     // about 28 degrees: above a green limit
    const r = router.route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    expect(r.steps.find((s) => s.kind === 'join').over).toBe(true);
  });

  it('a short steep join (a lift ending beside its run) is a last resort, with the above-your-limit warning', () => {
    const { R, router } = map({ len: 40, drop: 32 });   // about 39 degrees
    const r = router.route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    const j = r.steps.find((s) => s.kind === 'join');
    expect(j.over).toBe(true);
    const w = overWarning(R, r, 0, metres);
    expect(w.text).toContain('a link off the marked runs (Black)');
    // with a listed run beside it, the run is taken instead
    const r2 = map({ len: 40, drop: 32, other: true }).router.route({ node: 2 }, { node: 0 }, at(0));
    expect(r2.over).toEqual([]);
  });

  it('a join that climbs on the way is walked, and one that climbs a lot is not used', () => {
    const walked = map({ len: 200, drop: 0, bump: 12 }).router.route({ node: 2 }, { node: 0 }, at(3));
    const w = walked.steps.find((s) => s.kind === 'walk');
    expect(w).toBeTruthy();
    expect(w.climb).toBeGreaterThan(5);
    expect(walked.walk.length).toBe(1);
    expect(map({ len: 600, drop: 0, bump: 60 }).router.route({ node: 2 }, { node: 0 }, at(3)).ok).toBe(false);
  });

  // on the join E→J, `share` of the way along it
  const on = (len, share) => ({ x: len * share, y: 1500 });

  it('a skier, friend or pin on a join that is left out for that skier still gets a way, with the warning', () => {
    const { R, router } = map({ len: 200, drop: 160 });   // about 39 degrees
    for (const share of [0.2, 0.5, 0.9]) {
      const off = router.route(on(200, share), { node: 0 }, at(0));
      expect(off.ok).toBe(true);
      expect(off.over.map((s) => s.kind)).toEqual(['join']);
      expect(overWarning(R, off, 0, metres).text).toContain('a link off the marked runs (Black)');
      const to = router.route({ node: 1 }, on(200, share), at(0));
      expect(to.ok).toBe(true);
      expect(to.over.map((s) => s.kind)).toEqual(['join']);
    }
    expect(router.route(on(200, 0.2), on(200, 0.8), at(0)).over.length).toBe(1);
    expect(router.route({ node: 2 }, { node: 0 }, at(0)).ok).toBe(false);   // nobody is sent over it from elsewhere
  });

  it('a walked join that falls steeply is judged like any other: left out when long, warned about when short', () => {
    const long = map({ len: 200, drop: 100, bump: 60 });   // climbs over 5 m, then falls at more than 45 degrees
    expect(long.router.route({ node: 2 }, { node: 0 }, at(0)).ok).toBe(false);
    const short = map({ len: 90, drop: 50, bump: 40 });
    const r = short.router.route({ node: 2 }, { node: 0 }, at(0)), w = r.steps.find((s) => s.kind === 'walk');
    expect(w.over).toBe(true);
    expect(overWarning(short.R, r, 0, metres).text).toContain('a link off the marked runs (Double black)');
    expect(short.router.route({ node: 2 }, { node: 0 }, at(3)).over).toEqual([]);
  });

  it('… and gives a way from every point on it, always with the warning', () => {
    const { router } = map({ len: 200, drop: 100, bump: 60 });
    for (const share of [0.05, 0.3, 0.6, 0.75, 0.95]) {
      const r = router.route(on(200, share), { node: 0 }, at(0));
      expect(r.ok).toBe(true);
      expect(r.over.length).toBe(1);
    }
  });

  it('a walked join that only climbs steeply is not above the limit', () => {
    const r = map({ len: 60, drop: -35 }).router.route({ node: 2 }, { node: 0 }, at(0));
    expect(r.steps.find((s) => s.kind === 'walk')).toBeTruthy();
    expect(r.over).toEqual([]);
  });

  it('a run above the limit that is only touched at its end is no reason for a warning', () => {
    const { R, router } = map();
    R.trails[1].d = 2;   // "Home" starts where the join ends
    const r = router.route({ node: 2 }, { x: 200.001, y: 1499.9 }, at(0));
    expect(r.ok).toBe(true);
    expect(r.over).toEqual([]);
    expect(router.route({ node: 2 }, { node: 0 }, at(0)).over.map((s) => s.name)).toEqual(['Home']);
  });

  it('a run above the limit skied for only a metre or two still warns, in the middle of a way too', () => {
    const { R, router } = map();
    R.trails[1].d = 2;
    const down = (m) => ({ x: 200 - (200 * m) / Math.hypot(200, 1500), y: 1500 - (1500 * m) / Math.hypot(200, 1500) });
    for (const m of [1.2, 3, 12]) {
      const r = router.route({ node: 2 }, down(m), at(0));
      expect(r.over.map((s) => s.name)).toEqual(['Home']);
      expect(overWarning(R, r, 0, metres).title).toBe('No Green-only way there');
    }
    // the black piece is 2 m long, with a green one after it
    const g = map().R;
    g.trails.push({ id: 3, name: 'Short', d: 2 });
    g.graph.nodes.push([199.7, 1498, 1279]);
    g.graph.edges[3].a = 4; g.graph.edges[3].pts = [199.7, 1498, 0, 0];
    g.graph.edges.push({ a: 3, b: 4, k: 'p', r: 3, len: 2, pts: [200, 1500, 199.7, 1498] });
    expect(new Router(g, router.geo).route({ node: 2 }, { node: 0 }, at(0)).over.map((s) => s.name)).toEqual(['Short']);
  });

  it('the steepness levels follow tools/steepness.py: a join is judged on its steepest 30 m', () => {
    expect(JOIN_DEG).toEqual([25, 35, 45]);
    expect([10, 25, 30, 35, 40, 45, 50].map((d) => joinLevel(d))).toEqual([0, 0, 1, 1, 2, 2, 3]);
  });

  it('the warning about a link comes sooner than its cost: from 18 degrees at a green limit, 25 at blue, 35 at black', () => {
    expect(JOIN_TELL_DEG).toEqual([18, 25, 35]);
    for (const [limit, drop, told] of [[0, 60, false], [0, 73, true], [1, 73, false], [1, 115, true], [2, 115, false], [2, 160, true]]) {
      const { R, router } = map({ len: 200, drop });   // 60 m: 16.7 degrees, 73: 20, 115: 29.9, 160: 38.7
      const r = router.route({ node: 2 }, { node: 0 }, at(limit)), warned = overWarning(R, r, limit, metres);
      expect(r.over.map((s) => s.kind), `${drop} m at limit ${limit}`).toEqual(told ? ['join'] : []);
      // the name keeps the levels of the cost (JOIN_DEG); a link inside the limit by those is called steep, without a level
      expect(warned?.text.includes('a steep link off the marked runs')).toBe(told || undefined);
    }
  });

  it('a link of 35 to 45 degrees keeps the name Black, also where a steeper limit already warns', () => {
    const { R, router } = map({ len: 200, drop: 160 });   // 38.7 degrees
    const say = (max) => overWarning(R, router.route({ node: 2 }, { node: 0 }, at(max)), max, metres).text;
    expect(say(2)).toContain('a steep link off the marked runs');
    expect(overWarning(R, router.route(on(200, 0.2), { node: 0 }, at(1)), 1, metres).text).toContain('a link off the marked runs (Black)');
  });

  it('a link that is only told sooner changes no way: it is taken as before, though a longer run avoids it', () => {
    const { router } = map({ len: 200, drop: 73, other: true });
    expect(router.route({ node: 2 }, { node: 0 }, at(0)).steps[0].kind).toBe('join');
  });

  it('the way on from a place goes round a link that would be warned about', () => {
    const { router } = map({ len: 200, drop: 73, other: true });
    expect(router.wayOn({ node: 2 }, at(0)).over).toEqual([]);
  });

  it('without terrain a join is treated as before (no profile, no step of its own)', () => {
    const { R } = map({ len: 200, drop: 160 });
    const r = new Router(R).route({ node: 2 }, { node: 0 }, at(0));
    expect(r.ok).toBe(true);
    expect(r.steps.some((s) => s.kind === 'join')).toBe(false);
  });

  it('the voice guide says the link', () => {
    const { router } = map({ len: 200, drop: 20 });
    const r = router.route({ node: 2 }, { node: 0 }, at(0));
    expect(r.steps.map((s) => phrase(s, metres))).toContain('link 200 m off the marked runs');
    expect(typeof Guide).toBe('function');
  });
});
