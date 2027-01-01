// A hike the map marks (graph edge: hike, gate) is said as one: how long, how high, its gate and steep ground beside it. Maps
// without the mark say "Walk" as before, and no way changes. The card tells the distance on foot, not the climb as if it were one.
import { describe, expect, it } from 'vitest';
import { Router } from '../src/routing.js';
import { footText, gateNote, hikeText, hikeWarning, onFoot, walkNote, wayOnWarning } from '../src/routesteps.js';
import { Guide } from '../src/voice.js';

const metres = (m) => `${Math.round(m)} m`;
// lift (0 -> 1), a walk of 400 m that climbs 40 m, then the black run "Bowl" back to the lift. cliff: steep ground 20 m beside the walk
function map({ mark = {}, cliff = false, before = false } = {}) {
  const z = (x, y) => 1500 + Math.max(0, Math.min(400, x)) * 0.1 - (cliff && y > 12 ? (y - 12) * 1.2 : 0);
  const nodes = [[0, -3000, 1000], [0, 0, 1500], [400, 0, 1540], [-100, 0, 1500]];
  const e = (a, b, k, r, len, more) => ({ a, b, k, r, len, bi: k === 'w', pts: [...nodes[a].slice(0, 2), ...nodes[b].slice(0, 2)], ...more });
  const edges = [e(0, before ? 3 : 1, 'l', 0, 3000), e(1, 2, 'w', -1, 400, mark), e(2, 0, 'p', 0, 3100)];
  if (before) edges.push(e(3, 1, 'w', -1, 100));
  return new Router({ id: 'x', trails: [{ id: 0, name: 'Bowl', d: 3, pts: [400, 0, 0, -3000] }], lifts: [{ id: 0, name: 'Chair', dur: 400 }], graph: { nodes, edges } }, { elev: z });
}
const go = (r, maxDiff = 3, to = 2) => r.route({ node: 0 }, { node: to }, { maxDiff, closed: new Set(), tol: 'high' });
const hike = { hike: 1 }, gate = { hike: 1, gate: 1 };

describe('hikes the map marks', () => {
  it('say their length and climb, and the gate', () => {
    const r = go(map({ mark: gate })), s = r.steps.at(-1);
    expect(hikeText(s, metres, metres)).toBe('Hike 400 m, 40 m up');
    expect(gateNote(s)).toBe('Through the resort’s gate: check that it is open.');
    expect(hikeWarning(r, metres, metres)).toEqual({ title: 'Part of the way is a hike', text: '400 m on foot, 40 m up. Through the resort’s gate: check that it is open.' });
  });
  it('without a gate nothing is said about one', () => {
    const r = go(map({ mark: hike }));
    expect(gateNote(r.steps.at(-1))).toBe('');
    expect(hikeWarning(r, metres, metres).text).toBe('400 m on foot, 40 m up.');
  });
  it('steep ground beside the walk is told, though the walk itself is not steep', () => {
    const r = go(map({ mark: hike, cliff: true })), s = r.steps.at(-1);
    expect(s.steepOn).toBeUndefined();
    expect(walkNote(s)).toEqual({ text: 'steep ground close beside', say: 'Caution: steep ground close beside the way.', strong: true });
    expect(hikeWarning(r, metres, metres).text).toContain('There is steep ground on the way or close beside it.');
    expect(go(map({ mark: hike })).steps.at(-1).beside).toBeUndefined();
  });
  it('a walk without the mark stays a walk, with the same word about steep ground beside it', () => {
    const r = go(map({ cliff: true })), s = r.steps.at(-1);
    expect([s.kind, s.hike, s.gate, s.rise, s.drop, hikeWarning(r, metres, metres)]).toEqual(['walk', undefined, undefined, undefined, undefined, null]);
    expect(walkNote(s).text).toBe('steep ground close beside');
    expect(go(map()).steps.at(-1).beside).toBeUndefined();
  });
  it('the metres down are told beside the metres up, when there are enough of them', () => {
    const hump = (down) => { const m = map({ mark: hike }); m.geo.elev = (x) => 1500 + (x < 200 ? Math.max(0, x) * 0.2 : 40 - ((Math.min(400, x) - 200) / 200) * down); return new Router(m.resort, m.geo); };
    expect(hikeWarning(go(hump(25)), metres, metres).text).toBe('400 m on foot, 40 m up, 25 m down.');
    expect(hikeWarning(go(hump(8)), metres, metres).text).toBe('400 m on foot, 40 m up.');
    expect(new Guide(metres).update({ route: go(hump(25)), name: 'Bowl', fresh: true }, 1).join(' ')).toContain('400 m on foot, 40 m up, 25 m down.');
  });
  it('the gate is told on a plain walk too, before the start and aloud', () => {
    const r = go(map({ mark: { gate: 1 } }));
    expect([r.steps.at(-1).hike, hikeWarning(r, metres, metres)]).toEqual([undefined, null]);
    expect(gateNote(r.steps.at(-1))).toBe('Through the resort’s gate: check that it is open.');
    const said = new Guide(metres).update({ route: r, name: 'Bowl', fresh: true }, 1).join(' ');
    expect(said).toContain('then walk 400 m.');
    expect(said).toContain('Through the resort’s gate: check that it is open.');
    expect(said).not.toContain('hike');
  });
  it('the mark changes no way, distance or time', () => {
    const a = go(map({ cliff: true })), b = go(map({ mark: gate, cliff: true }));
    expect([b.pts, b.time, b.dist, b.climb, b.steps.length]).toEqual([a.pts, a.time, a.dist, a.climb, a.steps.length]);
  });
  it('a plain walk before the hike stays its own step', () => {
    const r = go(map({ mark: hike, before: true }));
    expect(r.steps.map((s) => [s.kind, Math.round(s.dist), !!s.hike])).toEqual([['lift', 3000, false], ['walk', 100, false], ['walk', 400, true]]);
    expect(go(map({ before: true })).steps.map((s) => Math.round(s.dist))).toEqual([3000, 500]);
  });
  it('the voice says the hike and the gate once, before the start', () => {
    const g = new Guide(metres), nav = { route: go(map({ mark: gate })), name: 'Bowl', fresh: true };
    const said = g.update(nav, 1).join(' ');
    expect(said).toContain('then hike 400 m, 40 m up.');
    expect(said).toContain('Part of the way is a hike: 400 m on foot, 40 m up. Through the resort’s gate: check that it is open.');
    expect(g.update({ ...nav, fresh: false }, 1).join(' ')).not.toContain('gate');
    expect(new Guide(metres).update({ route: go(map()), name: 'Bowl', fresh: true }, 1).join(' ')).toContain('then walk 400 m.');
  });
  it('hiking back to a lift is no easy way on: the run up there is still told', () => {
    const r = map({ mark: hike }), plain = map();
    for (const m of [r, plain]) {   // a second chair from the foot of the hike, so that walking back leads to a lift
      m.resort.lifts.push({ id: 1, name: 'Upper', dur: 100 });
      m.resort.graph.nodes.push([-300, 0, 1600]);
      m.resort.graph.edges.push({ a: 1, b: 4, k: 'l', r: 1, len: 300, bi: false, pts: [0, 0, -300, 0] });
    }
    const on = (m) => { const q = new Router(m.resort, m.geo); return wayOnWarning(m.resort, q.wayOn({ node: 2 }, { maxDiff: 1, closed: new Set() }), 1, metres); };
    expect(on(r).text).toContain('above your limit: Bowl');
    expect(on(plain)).toBe(null);   // without the mark: as before
  });
  it('someone whose limit is below the run up there is warned before the hike', () => {
    for (const mark of [hike, {}]) {
      const r = map({ mark }), opts = { maxDiff: 1, closed: new Set() };
      expect(wayOnWarning(r.resort, r.wayOn({ node: 2 }, opts), 1, metres).text).toContain('above your limit: Bowl');
      expect(go(r, 1).ok).toBe(true);
    }
  });
});

describe('how much is on foot', () => {
  it('the distance, and the climb beside it', () => {
    expect(footText(onFoot(go(map())), metres, metres)).toBe('400 m on foot, 40 m up');
  });
  it('a level walk has no climb, a short one is not told', () => {
    const walk = (dist, climb) => onFoot({ steps: [{ kind: 'ski', dist: 900, climb: 0 }, { kind: 'walk', dist, climb }] });
    expect(footText(walk(311, 2), metres, metres)).toBe('311 m on foot');
    expect(walk(30, 1)).toBe(null);
    expect(onFoot({ steps: [{ kind: 'ski', dist: 900, climb: 0 }] })).toBe(null);
  });
  it('climbing back up a run counts', () => {
    expect(onFoot({ steps: [{ kind: 'up', dist: 60, climb: 8 }] })).toEqual({ dist: 60, up: 8 });
  });
});
