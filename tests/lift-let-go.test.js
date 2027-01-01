import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';
import { letGo } from '../tools/lift_let_go.mjs';

// A drag lift whose skiers let go before the end wheel, where the runs start (config lift_unloading with "end": true):
// 0 bottom, 1 end wheel, 2 where the run starts, 3 foot of a chair near the wheel, 4 its top
const map = () => {
  const nodes = [[0, 0, 1500], [0, 800, 1740], [2, 740, 1722], [40, 790, 1737], [40, 1500, 1950]];
  const edges = [
    { a: 0, b: 1, k: 'l', r: 0, len: 800, bi: false }, { a: 3, b: 4, k: 'l', r: 1, len: 710, bi: false },
    { a: 2, b: 0, k: 'p', r: 0, len: 760, bi: false },
    { a: 1, b: 2, k: 'x', r: -1, len: 60, bi: false }, { a: 1, b: 3, k: 'w', r: -1, len: 41.2, bi: true },
  ].map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
  return {
    trails: [{ id: 0, osm: 11, name: 'Glacier Run', d: 0, pts: [2, 740, 0, 0] }],
    lifts: [{ id: 0, osm: 1, name: 'Drag', kind: 'surface', dur: 400, seats: 1, pts: [0, 0, 0, 800] },
      { id: 1, osm: 2, name: 'Chair', kind: 'chair', dur: 300, seats: 4, pts: [40, 790, 40, 1500] }],
    pois: [{ name: 'Drag (top)', x: 0, y: 800, n: 1 }], graph: { nodes, edges },
  };
};
const all = { maxDiff: 3, closed: new Set() };

describe('a drag lift that is left before its end wheel', () => {
  it('ends the ride and the place at the start of the run, with nothing left at the wheel', () => {
    const R = map(), c = letGo(R, 1), ride = R.graph.edges[0];
    expect([c.runs, Math.round(c.short), c.out]).toEqual([['Glacier Run'], 60, 1]);
    expect(ride).toMatchObject({ a: 0, b: 2, len: 740, f: 0.925, pts: [0, 0, 2, 740] });
    expect(R.pois[0]).toMatchObject({ x: 2, y: 740, n: 2 });
    expect(R.graph.edges.some((e) => e.a === 1 || e.b === 1)).toBe(false);
    expect(R.lifts).toEqual(map().lifts);
  });
  it('directions go from the lift straight onto the run, and still walk to the chair nearby', () => {
    const R = map(); letGo(R, 1);
    const r = new Router(R), kinds = (to) => r.route({ node: 0 }, { node: to }, all).steps.map((s) => s.kind);
    expect(kinds(2)).toEqual(['lift']);
    expect(kinds(4)).toEqual(['lift', 'walk', 'lift']);
  });
  it('refuses a chair, a lift that is not there, and a line on which no run starts', () => {
    expect(() => letGo(map(), 2)).toThrow('not a drag lift');
    expect(() => letGo(map(), 9)).toThrow('not on the map');
    const R = map(); R.trails[0].pts[0] = 30;
    expect(() => letGo(R, 1)).toThrow('0 places where runs start');
    const S = map(); S.graph.edges[2].b = 1;
    expect(() => letGo(S, 1)).toThrow('uses the end wheel');
  });
});
