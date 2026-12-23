import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';
import { Guide, phrase } from '../src/voice.js';

// A lift left partway along its line (config lift_unloading, #658): the build keeps the lift's own edge from bottom to
// top and adds a one-way edge of the same lift from a station to the point, with f its share of the ride and off: true.
describe('getting off a lift partway along its line (#658)', () => {
  // a gondola over a ridge: 0 bottom, 1 middle station on the ridge, 2 top (lower than the ridge); a run from the
  // ridge (1 to 3) and one from the top (2 to 0)
  const nodes = [[0, 0, 1500], [0, 600, 1800], [0, 1000, 1700], [600, 600, 1500]];
  const plain = [
    { a: 0, b: 2, k: 'l', r: 0, len: 1000, bi: true },
    { a: 1, b: 3, k: 'p', r: 0, len: 600 },
    { a: 2, b: 0, k: 'p', r: 1, len: 1000 },
  ];
  const off = { a: 0, b: 1, k: 'l', r: 0, len: 600, bi: false, f: 0.6, off: true };
  const fromTop = { a: 2, b: 1, k: 'l', r: 0, len: 400, bi: false, f: 0.4, off: true };
  const build = (edges) => new Router({
    trails: [{ id: 0, name: 'Ridge Run', d: 1 }, { id: 1, name: 'Front Side', d: 1 }],
    lifts: [{ id: 0, name: 'Ridge Gondola', dur: 500, seats: 8 }],
    graph: { nodes, edges: edges.map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] })) },
  });
  const all = { maxDiff: 3, closed: new Set() }, router = build([...plain, off]);
  const lift = (r) => r.steps.find((s) => s.kind === 'lift');
  const riding = (frac, down = false) => ({ lift: 0, frac, down, x: 0, y: 1000 * frac });

  it('without it no lift leads to the run on the ridge', () => {
    expect(build(plain).route({ node: 0 }, { node: 3 }, all).ok).toBe(false);
  });
  it('rides to the middle station for its share of the ride time, and says to get off there', () => {
    const r = router.route({ node: 0 }, { node: 3 }, all), whole = router.route({ node: 0 }, { node: 2 }, all);
    expect(r.steps.map((s) => s.kind)).toEqual(['lift', 'ski']);
    expect(lift(r).off).toBe(true);
    expect(lift(whole).time - lift(r).time).toBeCloseTo(500 * 0.4, 0);
    expect(phrase(lift(r))).toBe('ride the Ridge Gondola, get off at the middle station');
  });
  it('the ride to the top is as before, in one step', () => {
    const r = router.route({ node: 0 }, { node: 2 }, all);
    expect(r.steps).toEqual(build(plain).route({ node: 0 }, { node: 2 }, all).steps);
    expect(phrase(lift(r))).toBe('ride the Ridge Gondola');
  });
  it('nobody gets on there: no lift goes up from the ridge', () => {
    expect(router.route({ node: 1 }, { node: 2 }, all).ok).toBe(false);
  });
  it('coming from the top it is offered only where the map says so', () => {
    const top = { node: 2 }, ridge = { node: 3 };
    expect(router.route(top, ridge, all).steps.map((s) => s.name)).toEqual(['Front Side', 'Ridge Gondola', 'Ridge Run']);
    const r = build([...plain, off, fromTop]).route(top, ridge, all);
    expect(r.steps.map((s) => s.name)).toEqual(['Ridge Gondola', 'Ridge Run']);
    expect(lift(r).off).toBe(true);
  });

  // the run starts away from the middle station: the build joins them with a straight line, measured on the terrain (#657)
  describe('a join leads on from the middle station', () => {
    const joined = (len, drop) => {
      const n = [...nodes, [len, 600, 1800 - drop]];
      const edges = [plain[0], off, { a: 1, b: 4, k: 'x', r: -1, len, bi: false }, { a: 4, b: 3, k: 'p', r: 0, len: 600 - len }, plain[2]];
      return new Router({
        trails: [{ id: 0, name: 'Ridge Run', d: 1 }, { id: 1, name: 'Front Side', d: 1 }],
        lifts: [{ id: 0, name: 'Ridge Gondola', dur: 500, seats: 8 }],
        graph: { nodes: n, edges: edges.map((e) => ({ ...e, pts: [...n[e.a].slice(0, 2), ...n[e.b].slice(0, 2)] })) },
      }, { elev: (x) => 1800 - (drop * x) / len });
    };
    const metres = (m) => `${Math.round(m)} metres`;
    const said = (r) => {
      const g = new Guide(metres), nav = (from) => ({ name: 'Village', route: r.route(from, { node: 3 }, { ...all, maxDiff: 1 }) });
      return [g.update({ ...nav({ node: 0 }), fresh: true }, 5)[0], ...g.update(nav(riding(0.5)), 5)];
    };
    it('a long one is its own step after getting off, on the screen and in the voice', () => {
      const r = joined(80, 10).route({ node: 0 }, { node: 3 }, all);
      expect(r.steps.map((s) => [s.kind, !!s.off])).toEqual([['lift', true], ['join', false], ['ski', false]]);
      const [start, there] = said(joined(80, 10));
      expect(start).toMatch(/^Ride the Ridge Gondola, get off at the middle station, then link 80 metres off the marked runs\. /);
      expect(there).toBe('At the middle station, link 80 metres off the marked runs.');
    });
    it('one above the limit is said with the caution', () => {
      expect(said(joined(45, 40))[1]).toBe('At the middle station, link 45 metres off the marked runs. Caution: that is above your limit.');
    });
    it('a short gentle one is not said, and the step still says to get off', () => {
      const r = joined(20, 2).route({ node: 0 }, { node: 3 }, all);
      expect(r.steps.map((s) => [s.kind, !!s.off])).toEqual([['lift', true], ['ski', false]]);
      expect(said(joined(20, 2))[1]).toMatch(/^At the middle station, .*Ridge Run\.$/);
    });
  });

  describe('already on the lift', () => {
    const both = build([...plain, off, fromTop]);
    it('below the middle station: get off there, with only the rest of the ride and no queue', () => {
      const r = router.route(riding(0.2), { node: 3 }, all);
      expect(r.steps.map((s) => s.name)).toEqual(['Ridge Gondola', 'Ridge Run']);
      expect(lift(r)).toMatchObject({ off: true });
      expect(lift(r).dist).toBeCloseTo(400, 0);
      expect(lift(r).time).toBeCloseTo(200, 0);
    });
    it('a fix a few metres past it still gets off; well past it rides to the top', () => {
      expect(router.route(riding(0.62), { node: 3 }, all).steps[0].name).toBe('Ridge Run');
      const r = router.route(riding(0.8), { node: 3 }, all);
      expect(r.steps[0]).toMatchObject({ name: 'Ridge Gondola' });
      expect(r.steps[0].off).toBeUndefined();
    });
    it('riding down from the top: only where the map has that ride', () => {
      expect(lift(both.route(riding(0.9, true), { node: 3 }, all))).toMatchObject({ off: true });
      expect(lift(both.route(riding(0.9, true), { node: 3 }, all)).dist).toBeCloseTo(300, 0);
      const r = router.route(riding(0.9, true), { node: 3 }, all).steps;   // down to the bottom, then up again
      expect(r.map((s) => !!s.off)).toEqual([false, true, false]);
    });
    it('the voice says what to do at the middle station, not at the top', () => {
      const g = new Guide((m) => `${Math.round(m)} metres`), nav = (frac) => ({ name: 'Village', route: router.route(riding(frac), { node: 3 }, all) });
      expect(g.update({ ...nav(0.2), fresh: true }, 5)[0]).toMatch(/^Ride the Ridge Gondola, get off at the middle station, then /);
      const said = g.update(nav(0.5), 5);
      expect(said).toHaveLength(1);
      expect(said[0]).toMatch(/^At the middle station, .*Ridge Run\.$/);
    });
  });
});
