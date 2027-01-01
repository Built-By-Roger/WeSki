import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';
import { compareTrips } from '../tools/compare_trips.mjs';

/** Two ways from the bottom of the chair Low (node 0) to the top of High (node 3): High's own chair by the green run, or the chair Fast and
 *  its black run. `fast` is Fast's ride time in seconds. */
function map(fast) {
  const nodes = [[0, 0, 1000], [0, 900, 1300], [900, 0, 1010], [900, 900, 1310], [400, 900, 1305]];
  const edge = (a, b, k, r = -1, bi = false) => ({ a, b, k, r, bi, len: Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]), pts: [...nodes[a].slice(0, 2), ...nodes[b].slice(0, 2)] });
  const R = { id: 'test', lifts: [{ id: 0, name: 'Low', dur: 9000 }, { id: 1, name: 'High', dur: 300 }, { id: 2, name: 'Fast', dur: fast }], pois: [],
    trails: [{ id: 0, osm: 1, name: 'Easy', d: 0 }, { id: 1, osm: 2, name: 'Hard', d: 1 }],
    graph: { nodes, edges: [edge(0, 1, 'l', 0), edge(2, 3, 'l', 1), edge(0, 4, 'l', 2), edge(1, 2, 'p', 0), edge(4, 2, 'p', 1)] } };
  return { R, router: new Router(R) };
}

describe('trips after a correction (tools/compare_trips.mjs)', () => {
  it('says nothing when nothing changed', () => {
    const r = compareTrips(map(20000), map(20000));
    expect(r.trips).toBeGreaterThan(0);
    expect(r).toMatchObject({ harder: [], longer: [], easier: 0, lost: [] });
  });
  it('finds a trip from the bottom of a lift that a faster chair leads over harder ground', () => {
    const r = compareTrips(map(20000), map(60));
    expect(r.harder.length).toBeGreaterThan(0);
    expect(r.harder[0]).toMatchObject({ from: 'Low (bottom)', to: 'High (top)', level: 0 });
    expect(r.harder[0].one[1]).toBeGreaterThan(r.harder[0].one[0]);
    expect(r.harder.every((t) => t.from.endsWith('(bottom)'))).toBe(true);
  });
  it('counts the way back to easier ground as easier and longer, with the reason', () => {
    const r = compareTrips(map(60), map(20000));
    expect(r.harder).toEqual([]);
    expect(r.easier).toBeGreaterThan(0);
    expect(r.longer[0].why).toBe('less hard ground');
  });
  it('says when the way is the same and only a lift became slower', () => {
    expect(compareTrips(map(60), map(600)).longer.map((t) => t.why)).toEqual(expect.arrayContaining(['the same way with slower lifts']));
    expect(compareTrips(map(60), map(600)).harder).toEqual([]);
  });
  // The queue's rows 749, 751, 981 and 989: people let go of a drag lift before its end wheel, so its top is another point on the new map.
  it('starts from where a lift ends on each map, when its top was moved', () => {
    const moved = (run) => {
      const { R } = map(20000), g = R.graph;
      g.nodes.push([0, 860, 1290]);
      g.edges.find((e) => e.k === 'l' && e.r === 0).b = 5;
      const easy = g.edges.find((e) => e.k === 'p' && e.r === 0);
      if (run) easy.a = 5; else g.edges.splice(g.edges.indexOf(easy), 1);
      return { R, router: new Router(R) };
    };
    expect(compareTrips(map(20000), moved(true)).lost).toEqual([]);
    expect(compareTrips(map(20000), moved(false)).lost).toContainEqual({ from: 'Low (top)', to: 'High (bottom)', level: 0 });
  });
});
