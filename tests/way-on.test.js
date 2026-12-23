import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';
import { wayOnWarning, deadEndWarning } from '../src/routesteps.js';
import { Guide } from '../src/voice.js';

// #665: a route that ends on a place whose only way on is harder than the limit says so before the start.
//
//   lift top T (node 1) --green "Meadow"--> M (node 2) --black "Wall"--> base B (node 0, bottom of the lift)
//                                            M ------green "Path"-----> B   (only on the second map)
const nodes = [[0, 0, 1000], [0, 1000, 1400], [300, 600, 1250]];
const map = (withPath) => {
  const edges = [
    { a: 0, b: 1, k: 'l', r: 0, len: 1000 },
    { a: 1, b: 2, k: 'p', r: 0, len: 700 },
    { a: 2, b: 0, k: 'p', r: 1, len: 650 },
    ...(withPath ? [{ a: 2, b: 0, k: 'p', r: 2, len: 900 }] : []),
  ].map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
  return {
    trails: [{ id: 0, name: 'Meadow', d: 0 }, { id: 1, name: 'Wall', d: 2 }, { id: 2, name: 'Path', d: 0 }],
    lifts: [{ id: 0, name: 'Summit Chair', dur: 400 }], graph: { nodes, edges },
  };
};
const metres = (m) => `${Math.round(m)} m`;
const green = { maxDiff: 0, closed: new Set() }, black = { maxDiff: 2, closed: new Set() };

describe('the way on from a destination (#665)', () => {
  const R = map(false), router = new Router(R);
  it('a green route that ends where only a black leads on warns before the start', () => {
    const to = router.route({ node: 1 }, { node: 2 }, green);
    expect(to.ok && to.over).toEqual([]);                 // the route itself stays within the limit
    const w = wayOnWarning(R, router.wayOn({ node: 2 }, green), 0, metres);
    expect(w.title).toBe('The way on from there is above your Green limit');
    expect(w.text).toBe('From there to the nearest lift, the way on includes 650 m above your limit: Wall (Black).');
  });
  it('the same place with a black limit says nothing', () => {
    expect(wayOnWarning(R, router.wayOn({ node: 2 }, black), 2, metres)).toBe(null);
  });
  it('a place with an easy way on says nothing', () => {
    const R2 = map(true);
    expect(wayOnWarning(R2, new Router(R2).wayOn({ node: 2 }, green), 0, metres)).toBe(null);
  });
  it('a piece without a name is called what it is', () => {
    const w = { over: [{ kind: 'join', name: null, ref: -1, d: 2, dist: 80 }, { kind: 'walk', name: null, ref: -1, d: 2, dist: 40 }] };
    expect(wayOnWarning(R, w, 0, metres).text).toBe('From there to the nearest lift, the way on includes 120 m above your limit: short link off the marked runs (Black), walk on foot (Black).');
  });
  it('only the metres above the limit are counted, as on the route itself', () => {
    const w = { over: [{ kind: 'walk', name: null, ref: -1, d: 2, dist: 400, hard: 60 }] };
    expect(wayOnWarning(R, w, 0, metres).text).toContain('includes 60 m above your limit');
  });
  it('a closed lift is not a way on', () => {
    expect(router.wayOn({ node: 2 }, { ...green, closed: new Set(['l0']) })).toBe(null);
  });
  it('a place off the network has no answer', () => {
    expect(router.wayOn({ x: 9000, y: 9000 }, green)).toBe(null);
  });
  it('a way on that starts with a walk over 700 m is judged too (#657)', () => {
    // from the end of Meadow: 900 m of level walk, then the black to the lift
    const N = [[0, 0, 1400], [0, -400, 1360], [0, -1300, 1360], [0, -1700, 1200]];
    const e = (a, b, k, r) => ({ a, b, k, r, len: N[a][1] - N[b][1] || 1, pts: [...N[a].slice(0, 2), ...N[b].slice(0, 2)] });
    const R3 = { trails: [{ id: 0, name: 'Meadow', d: 0 }, { id: 1, name: 'Wall', d: 2 }], lifts: [{ id: 0, name: 'Chair', dur: 400 }],
      graph: { nodes: N, edges: [e(0, 1, 'p', 0), e(1, 2, 'x', -1), e(2, 3, 'p', 1), { ...e(0, 3, 'l', 0), a: 3, b: 0 }] } };
    const far = new Router(R3, { elev: (x, y) => (y > -400 ? 1360 + (400 + y) * 0.1 : y > -1300 ? 1360 + 12 * Math.sin((Math.PI * (-400 - y)) / 900) : 1360 + (y + 1300) * 0.4) });
    expect(wayOnWarning(R3, far.wayOn({ node: 1 }, green), 0, metres).text).toContain('Wall (Black)');
    expect(far.wayOn({ node: 1 }, { ...green, closed: new Set(['l0']) })).toBe(null);
  });
  it('spoken directions say when no way back is known, once (#657)', () => {
    const g = new Guide(metres), nav = { route: router.route({ node: 1 }, { node: 2 }, green), name: 'Hut', fresh: true, trap: deadEndWarning({ noWayOut: true }) };
    expect(g.update(nav, 5).join(' ')).toContain('Our map shows no lift you can reach from there. Ask ski patrol how to get back before you go.');
    expect(g.update({ ...nav, fresh: true }, 5).join(' ')).not.toContain('no lift');
  });
  it('spoken directions say it once, when they start', () => {
    const g = new Guide(metres), route = router.route({ node: 1 }, { node: 2 }, green);
    const nav = { route, name: 'Hut', fresh: true, wayOn: { title: 'x', text: 'y' } };
    expect(g.update(nav, 5).join(' ')).toMatch(/Caution: the way on from Hut is above your limit\./);
    expect(g.update({ ...nav, fresh: true }, 5).join(' ')).not.toMatch(/way on/);
  });
});
