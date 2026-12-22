import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';

// A lift boarded partway along its line (config lift_boarding, #628): the build keeps the lift's own edge from bottom to
// top and adds a one-way edge of the same lift from the boarding point to the top, with f its share of the ride.
describe('boarding a lift partway along its line (#628)', () => {
  // the line falls from its bottom station into a gorge and climbs to the top, like Alpauris at Alpe d'Huez
  const nodes = [[0, 0, 1700], [0, 300, 1520], [0, 1300, 1806], [200, 0, 1650]];
  const edges = [
    { a: 0, b: 2, k: 'l', r: 0, len: 1300, bi: true },
    { a: 1, b: 2, k: 'l', r: 0, len: 1000, bi: false, f: 0.77 },
    { a: 3, b: 1, k: 'p', r: 0, len: 360 },
  ].map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
  const router = new Router({
    trails: [{ id: 0, name: 'Le Gua', d: 1 }], lifts: [{ id: 0, name: 'Alpauris', dur: 300, seats: 4 }],
    graph: { nodes, edges },
  });
  const all = { maxDiff: 3, closed: new Set() };
  const lift = (r) => r.steps.find((s) => s.kind === 'lift');

  // both rides include the same usual queue, so the difference is the part of the ride left out
  const part = router.route({ node: 3 }, { node: 2 }, all), whole = router.route({ node: 0 }, { node: 2 }, all);
  it('a run ending at the boarding point rides the rest of the lift, for its share of the ride time', () => {
    expect(part.ok).toBe(true);
    expect(part.steps.map((s) => s.kind)).toEqual(['ski', 'lift']);
    expect(lift(whole).time - lift(part).time).toBeCloseTo(300 * (1 - 0.77), 0);
  });
  it('from the bottom station the whole lift is ridden once, at its full time', () => {
    expect(whole.steps.filter((s) => s.kind === 'lift')).toHaveLength(1);
    expect(lift(whole).dist).toBeCloseTo(1300, 0);
  });
  it('the boarding piece is one-way: nobody is sent down from the top to the boarding point', () => {
    const r = router.route({ node: 2 }, { node: 1 }, all);
    expect(r.ok && r.steps.some((s) => s.kind === 'lift' && s.dist < 1100)).toBe(false);
  });
});
