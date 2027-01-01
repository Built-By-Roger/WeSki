import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';
import { lostRuns } from '../tools/check_lost_runs.mjs';

/** A chair up to 1, run Home back down, and a bowl whose top (2) is reached by `ways`; its run leads back to the chair. */
function map(ways, { bowl = 'Bowl', hide } = {}) {
  const nodes = [[0, 0, 1000], [0, 900, 1300], [500, 900, 1303], [500, 0, 1010]];
  const edge = (a, b, k, r = -1, bi = false) => ({ a, b, k, r, bi, len: Math.hypot(nodes[a][0] - nodes[b][0], nodes[a][1] - nodes[b][1]), pts: [...nodes[a].slice(0, 2), ...nodes[b].slice(0, 2)] });
  const R = { id: 'test', lifts: [{ id: 0, name: 'Chair', dur: 300 }], pois: [],
    trails: [{ id: 0, osm: 1, name: 'Home', d: 0 }, { id: 1, osm: 2, name: bowl, d: 2, hide }, { id: 2, osm: 3, name: 'Hike', d: 0 }],
    graph: { nodes, edges: [edge(0, 1, 'l', 0), edge(1, 0, 'p', 0), edge(2, 3, 'p', 1), edge(3, 0, 'x'), ...ways.map(([a, b, k, r]) => edge(a, b, k, r))] } };
  return { R, router: new Router(R) };
}
const JOIN = [1, 2, 'x', -1], PATH = [2, 1, 'p', 2];

describe('runs lost by a correction (tools/check_lost_runs.mjs)', () => {
  it('names a run nothing leads to any more, for every level', () => {
    expect(lostRuns(map([JOIN]), map([])).lost).toMatchObject([{ name: 'Bowl', osm: 2, levels: [0, 1, 2, 3], uphill: ['low', 'normal', 'high'] }]);
  });
  it('is quiet where the real path leads up there, though it is drawn downhill', () => {
    expect(lostRuns(map([JOIN, PATH]), map([PATH])).lost).toEqual([]);
  });
  it('is quiet about a run that could not be reached before either', () => {
    expect(lostRuns(map([]), map([])).lost).toEqual([]);
  });
  it('follows a run with a new name by its way number', () => {
    expect(lostRuns(map([JOIN]), map([JOIN], { bowl: 'Baby Bowl' }))).toMatchObject({ lost: [], gone: [] });
    expect(lostRuns(map([JOIN]), map([], { bowl: 'Baby Bowl' }))).toMatchObject({ lost: [{ name: 'Bowl', osm: 2, levels: [0, 1, 2, 3] }], gone: [] });
  });
  it('says when a run is not shown on the new map, and leaves out hidden runs', () => {
    const r = lostRuns(map([JOIN]), map([JOIN], { hide: 1 }));
    expect(r.lost).toEqual([]);
    expect(r.gone).toMatchObject([{ name: 'Bowl' }]);
    expect(lostRuns(map([JOIN], { hide: 1 }), map([], { hide: 1 })).lost).toEqual([]);
  });
  it('names a run nothing leads away from any more', () => {
    const cut = map([JOIN]); cut.R.graph.edges = cut.R.graph.edges.filter((e) => !(e.a === 3 && e.b === 0));
    const after = { R: cut.R, router: new Router(cut.R) };
    expect(lostRuns(map([JOIN]), after).stuck).toMatchObject([{ name: 'Bowl', osm: 2, levels: [0, 1, 2, 3] }]);
    expect(lostRuns(map([JOIN]), map([JOIN])).stuck).toEqual([]);
    expect(lostRuns(after, after).stuck).toEqual([]);
  });
});
