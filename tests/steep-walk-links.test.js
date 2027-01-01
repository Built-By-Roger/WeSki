// A walk inside a route (graph edges 'w', and a join that is walked) says when it is steep, up or down. A straight link
// the build made up is told plainly; a mapped path milder, because a path beside a building or a road cut can look steep.
import { describe, expect, it } from 'vitest';
import { Router } from '../src/routing.js';
import { walkNote } from '../src/routesteps.js';
import { Guide } from '../src/voice.js';

const metres = (m) => `${Math.round(m)} m`;
// lift (0 -> 1), a walk of `pieces` from its top along x, then the green run "Home" back to the lift. deg: how steep the ground is
// from x = 40 to x = 40 + steepFor (level elsewhere); up: it climbs there instead of falling
function map({ deg = 0, steepFor = 60, up = false, pieces = [[0, 200]], mapped = false } = {}) {
  const fall = Math.tan((deg * Math.PI) / 180) * (up ? -1 : 1), z = (x) => 1500 - fall * Math.min(steepFor, Math.max(0, x - 40));
  const nodes = [[0, 3000, 1000], [0, 0, 1500]], edges = [{ a: 0, b: 1, k: 'l', r: 0, len: 3000, bi: false }];
  for (const [a, b] of pieces) {
    nodes.push([b, 0, z(b)]);
    const path = mapped === true || mapped === b;
    edges.push({ a: nodes.length - 2, b: nodes.length - 1, k: 'w', r: -1, len: b - a, bi: true, pts: path ? [a, 0, (a + b) / 2, 0, b, 0] : [a, 0, b, 0] });
  }
  edges.push({ a: nodes.length - 1, b: 0, k: 'p', r: 0, len: 3200, bi: false });
  for (const e of edges) e.pts ??= [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)];
  const R = { trails: [{ id: 0, name: 'Home', d: 0 }], lifts: [{ id: 0, name: 'Chair', dur: 400 }], graph: { nodes, edges } };
  return new Router(R, { elev: (x, y) => (y > 100 ? 1000 : z(x)) });
}
const walkOf = (r, maxDiff = 1) => {
  const x = r.route({ node: 1 }, { node: 0 }, { maxDiff, closed: new Set(), tol: 'high' });
  expect(x.ok).toBe(true);
  return { x, s: x.steps.find((s) => s.kind === 'walk') };
};

describe('steep walks inside a route', () => {
  it('a gentle walk says nothing', () => {
    const { s } = walkOf(map({ deg: 15 }));
    expect(s.steepOn).toBeUndefined();
    expect(walkNote(s)).toBe(null);
  });
  it('a straight link is told plainly, falling or climbing', () => {
    for (const up of [false, true]) {
      const { s } = walkOf(map({ deg: 34, up, steepFor: 40 }));
      expect(s.steepOn).toBe('link');
      expect(walkNote(s)).toEqual({ text: 'steep walk', say: 'Caution: steep walk.', strong: true });
    }
  });
  it('a mapped path is told with a milder wording, until the ground is steep enough beside it', () => {
    const steep = walkOf(map({ deg: 34, mapped: true })).s;
    expect([steep.steepOn, walkNote(steep).text]).toEqual(['path', 'steep ground close beside']);
    const { s } = walkOf(map({ deg: 28, mapped: true }), 0);
    expect(s.steepOn).toBe('path');
    expect(walkNote(s)).toEqual({ text: 'may be steep in places', say: 'This path may be steep in places.', strong: false });
  });
  it('steep ground beside it: milder on a mapped path than on a straight link', () => {
    const beside = (mapped) => { const r = map({ mapped }); r.geo.elev = (x, y) => 1500 - Math.max(0, Math.min(90, y - 12)) * 1.2; return walkOf(new Router(r.resort, r.geo)).s; };
    expect(walkNote(beside(false)).text).toBe('steep ground close beside');
    expect(beside(true).steepOn).toBeUndefined();
    expect(walkNote(beside(true))).toEqual({ text: 'may be steep ground beside it', say: 'There may be steep ground beside this path.', strong: false });
  });
  it('30 degrees counts for everyone, 25 for a green limit', () => {
    const r = map({ deg: 28 });
    expect(walkOf(r, 0).s.steepOn).toBe('link');
    expect(walkOf(r, 1).s.steepOn).toBeUndefined();
    expect(walkOf(map({ deg: 34 }), 3).s.steepOn).toBe('link');
  });
  it('a few steep steps are not a steep walk', () => {
    expect(walkOf(map({ deg: 40, steepFor: 8 })).s.steepOn).toBeUndefined();
  });
  it('is found across pieces that are each too short to tell, and named after the piece it lies on', () => {
    const pieces = [[0, 40], [40, 52], [52, 64], [64, 76], [76, 88], [88, 200]];
    expect(walkOf(map({ deg: 34, steepFor: 48, pieces })).s.steepOn).toBe('link');
    expect(walkOf(map({ deg: 34, steepFor: 48, pieces, mapped: true })).s.steepOn).toBe('path');
    // the steep ground is on the straight link, the mapped path after it is level
    expect(walkOf(map({ deg: 34, steepFor: 60, pieces: [[0, 100], [100, 200]], mapped: 200 })).s.steepOn).toBe('link');
    expect(walkOf(map({ deg: 34, steepFor: 60, pieces: [[0, 100], [100, 200]], mapped: 100 })).s.steepOn).toBe('path');
  });
  it('changes no way and no time, and spoken directions say it with the step', () => {
    const { x } = walkOf(map({ deg: 34 }));
    expect(x.over).toEqual([]);
    const said = new Guide(metres).update({ route: x, name: 'Hut', fresh: true }, 1).join(' ');
    expect(said).toContain('Caution: steep walk.');
    expect(said).not.toContain('above your limit');
  });
});
