// Cut-acrosses over harder ground (off in the app: only with the option "crosses"): the way that avoids them, when it may
// replace the way found first, and the warning when it may not.
import { describe, it, expect } from 'vitest';
import { existsSync } from 'node:fs';
import { Router, isFairer } from '../src/routing.js';
import { overWarning } from '../src/routesteps.js';
import { Guide } from '../src/voice.js';
import { loadResort } from './helpers.js';

// a way as route() returns it: `one` metres one level above the limit, `two` metres two or more, `min` minutes
const way = ({ one = 0, two = 0, min = 10, steps = [] }) => ({ ok: true, time: min * 60, ground: { one, two }, steps });
const step = (kind, dist, steepOn) => ({ kind, dist, ...(steepOn && { steepOn }) });

describe('when the way round a cut-across over harder ground replaces the one found first', () => {
  const now = way({ two: 60 });

  it('needs less harder ground in all, and no more of what is two levels above', () => {
    expect(isFairer(now, way({}))).toBe(true);
    expect(isFairer(now, way({ two: 60 }))).toBe(false);
    expect(isFairer(now, way({ one: 61 }))).toBe(false);
    expect(isFairer(way({ one: 400 }), way({ two: 100 }))).toBe(false);
    expect(isFairer(now, { ok: false })).toBe(false);
  });

  it('is at most 5 minutes longer, or 15 when it saves 50 m', () => {
    expect(isFairer(now, way({ two: 20, min: 15 }))).toBe(true);
    expect(isFairer(now, way({ two: 20, min: 15.1 }))).toBe(false);
    expect(isFairer(now, way({ two: 10, min: 25 }))).toBe(true);
    expect(isFairer(now, way({ min: 25.1 }))).toBe(false);
  });

  it('has at most 100 m more on foot, and not one more steep walk', () => {
    expect(isFairer(now, way({ steps: [step('walk', 60), step('up', 40)] }))).toBe(true);
    expect(isFairer(now, way({ steps: [step('walk', 60), step('offwalk', 41)] }))).toBe(false);
    expect(isFairer(now, way({ steps: [step('walk', 50, 'path')] }))).toBe(false);
  });
});

// Two easy runs 68 m apart, Left and Right, with a wide hard one, Middle, between them: 52 m of a cut across are on it.
// `round` leads from the bottom of Left to the bottom of Right another way.
const hill = (round, middle = 2) => {
  const at = (x, y) => [x, y, 1000 + y * 0.15];
  const nodes = [at(0, 0), at(0, -400), at(68, 0), at(68, -400), at(34, 0), at(34, -400)];
  const trails = [{ id: 0, name: 'Left', d: 0, w: 16 }, { id: 1, name: 'Right', d: 0, w: 16 }, { id: 2, name: 'Middle', d: middle, w: 80 }, { id: 3, name: 'Round', d: round?.d ?? 0, w: 16 }]
    .map((t, i) => ({ ...t, pts: [[0, 0, 0, -400], [68, 0, 68, -400], [34, 0, 34, -400], [0, -400, 0, -900, 500, -900, 500, -400, 68, -400]][i] }));
  const edges = [0, 1, 2].map((r) => ({ a: [0, 2, 4][r], b: [1, 3, 5][r], k: 'p', r, len: 400, pts: trails[r].pts }));
  if (round) edges.push({ a: 1, b: 3, k: round.k ?? 'p', r: 3, len: round.len, bi: false, pts: trails[3].pts });
  const resort = { country: 'us', trails, lifts: [], graph: { nodes, edges } };
  const router = new Router(resort, { elev: (x, y) => at(x, y)[2] });
  return { resort, go: (o) => router.route({ node: 0 }, { node: 3 }, { maxDiff: 0, closed: new Set(), ...o }), router };
};
const names = (r) => r.steps.map((s) => s.name ?? s.kind);
const crossing = (r) => r.steps.find((s) => s.kind === 'cross');

describe('a cut-across over harder ground', () => {
  it('changes nothing unless asked for', () => {
    const r = hill({ len: 1000 }).go({});
    expect(names(r)).toContain('cross');
    expect(r.over).toEqual([]);
  });

  it('is avoided when there is a fair way round', () => {
    const r = hill({ len: 1000 }).go({ crosses: true });
    expect(names(r)).toEqual(['Left', 'Round']);
    expect(r.over).toEqual([]);
    expect(r.ground).toEqual({ one: 0, two: 0 });
  });

  it('is never closed: with no way round it stays, and says so with the metres of hard ground, not its whole length', () => {
    const { resort, go } = hill(null), r = go({ crosses: true });
    expect(r.pts).toEqual(go({}).pts);
    expect(r.over).toEqual([crossing(r)]);
    expect(crossing(r).hard).toBeGreaterThan(48);
    expect(crossing(r).hard).toBeLessThan(56);
    expect(crossing(r).dist).toBeGreaterThan(67);
    const w = overWarning(resort, r, 0, (m) => `${Math.round(m / 10) * 10} m`);
    expect(w.text).toBe('The only route includes 50 m above your limit: Middle (Black). Everything else stays within it.');
  });

  it('is not left for a long walk (as at Nashoba Valley)', () => {
    const r = hill({ k: 'w', len: 200 }).go({ crosses: true });
    expect(names(r)).toContain('cross');
    expect(r.over.map((s) => s.kind)).toEqual(['cross']);
  });

  it('is not left for a way with more hard ground (as at Big Sky)', () => {
    const r = hill({ len: 200, d: 2 }, 3).go({ crosses: true, maxDiff: 1 });
    expect(names(r)).toContain('cross');
    expect(r.over.map((s) => s.kind)).toEqual(['cross']);
  });

  it('means nothing to a skier of that level', () => {
    const r = hill({ len: 1000 }).go({ crosses: true, maxDiff: 2 });
    expect(r.pts).toEqual(hill({ len: 1000 }).go({ maxDiff: 2 }).pts);
    expect(r.over).toEqual([]);
  });

  it('is not said when less than 50 m of it are hard', () => {
    const h = hill(null);
    h.resort.trails[0].w = 28;   // Left is wider, which leaves 46 m of Middle
    const r = h.go({ crosses: true });
    expect(r.ground.two).toBeGreaterThan(40);
    expect(r.ground.two).toBeLessThan(50);
    expect(r.over).toEqual([]);
  });

  it('counts from where the skier stands, beside the runs too', () => {
    const { router } = hill(null), o = { maxDiff: 0, closed: new Set(), crosses: true };
    const r = router.route({ x: 0, y: -100 }, { x: 68, y: -300 }, o);
    expect(r.over.map((s) => s.kind)).toEqual(['cross']);
    expect(r.ground.two).toBeGreaterThan(48);
  });

  it('is told aloud before it starts', () => {
    const r = hill(null).go({ crosses: true }), g = new Guide((m) => `${Math.round(m)} m`), i = r.steps.findIndex((s) => s.kind === 'cross');
    const route = { ...r, steps: r.steps.slice(Math.max(0, i - 1)) };
    const said = [...g.update({ name: 'the end', route, fresh: true }, 5), ...g.update({ name: 'the end', route: { ...route, steps: route.steps.map((s, k) => (k || s.kind === 'cross' ? s : { ...s, dist: 20 })) } }, 5)].join(' ');
    expect(said).toContain('above your limit');
  });

  it('is told for the way on from a destination', () => {
    const h = hill(null);
    h.resort.graph.nodes.push([68, -900, 865]);
    h.resort.lifts.push({ id: 0, name: 'Chair', kind: 'chair', dur: 100 });
    h.resort.graph.edges.push({ a: 3, b: 6, k: 'l', r: 0, len: 500, pts: [68, -400, 68, -900] });
    const router = new Router(h.resort, { elev: (x, y) => 1000 + y * 0.15 });
    expect(router.wayOn({ node: 0 }, { maxDiff: 0, closed: new Set() }).over).toEqual([]);
    expect(router.wayOn({ node: 0 }, { maxDiff: 0, closed: new Set(), crosses: true }).over.map((s) => s.kind)).toEqual(['cross']);
  });
});

describe('on the way: a way round that was shown is kept', () => {
  // 200 m on foot round is too much to choose, but not to go on with once the skier is on it
  const { go } = hill({ k: 'w', len: 200 });
  const shown = (o) => ({ ...way({ min: 20, steps: [step('walk', 200)] }), round: true, ...o });

  it('marks a way round', () => {
    expect(hill({ len: 1000 }).go({ crosses: true }).round).toBe(true);
    expect(go({ crosses: true }).round).toBeUndefined();
  });

  it('is not changed back for a cut-across over harder ground', () => {
    const r = go({ crosses: true, held: shown() });
    expect(names(r)).not.toContain('cross');
    expect(r.over).toEqual([]);
    expect(r.round).toBe(true);
  });

  it('is given up when it would take longer, or need more walking, than was shown', () => {
    expect(names(go({ crosses: true, held: shown({ time: 60 }) }))).toContain('cross');
    expect(names(go({ crosses: true, held: shown({ steps: [step('walk', 100)] }) }))).toContain('cross');
  });

  it('means nothing after a way that was not a way round, or with the option off', () => {
    expect(names(go({ crosses: true, held: shown({ round: undefined }) }))).toContain('cross');
    expect(go({ held: shown() }).pts).toEqual(go({}).pts);
  });
});

describe('with the gentler way round', () => {
  // from far away to the bottom of Right: 10 m of Short, a hard run, or Long, an easy one, and then the cut across Middle
  const h = hill(null);
  h.resort.graph.nodes.push([-1000, 0, 1000]);
  h.resort.trails.push({ id: 4, name: 'Short', d: 2, pts: [-1000, 0, -1000, -10] }, { id: 5, name: 'Long', d: 0, pts: [-1000, 0, -1000, 50] });
  h.resort.graph.edges.push({ a: 6, b: 3, k: 'p', r: 4, len: 10, pts: [-1000, 0, -1000, -10] }, { a: 6, b: 0, k: 'p', r: 5, len: 1000, pts: [-1000, 0, -1000, 50] });
  const router = new Router(h.resort, { elev: (x, y) => 1000 + y * 0.15 });
  const go = (o) => names(router.route({ node: 6 }, { node: 3 }, { maxDiff: 0, closed: new Set(), ...o }));

  it('does not take a gentler way that cuts across more hard ground', () => {
    expect(go({})).toEqual(['Short']);
    expect(go({ try: true })).toContain('cross');
    expect(go({ try: true, crosses: true })).toEqual(['Short']);
  });
});

// the three trips that showed the limits are needed: without them the way round has more hard ground, or is far too long
describe('real trips where the way round is no better', () => {
  const trips = [['nashoba-valley', 0, 'Sundance Triple', 'b', 'Magic', 'a'], ['val-gardena-groden-gherdeina', 1, 'Comici II', 'b', 'Sotsaslong', 'a'], ['big-sky', 1, 'Shedhorn 4', 'b', 'Thunder Wolf', 'a']];
  for (const [id, maxDiff, from, , to] of trips) {
    it.skipIf(!existsSync(`public/data/${id}/terrain.bin`))(`${id}: ${from} to ${to}`, () => {
      const { resort, geo } = loadResort(id), router = new Router(resort, geo);
      const lift = (n) => router.edges.find((e) => e.k === 'l' && resort.lifts[e.r].name?.startsWith(n));
      const go = (o) => router.route({ node: lift(from).b }, { node: lift(to).a }, { maxDiff, closed: new Set(), tol: 'normal', ...o });
      const old = go({}), now = go({ crosses: true });
      expect(now.ok).toBe(true);
      expect(now.pts).toEqual(old.pts);
      expect(now.over.some((s) => s.kind === 'cross')).toBe(true);
    });
  }
});
