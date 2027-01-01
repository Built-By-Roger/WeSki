// Directions keep what a move costs between questions (Router._costs). An answer must never depend on what was asked before:
// another skier, another uphill setting, another run closed.
import { describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { Geo } from '../src/geo.js';
import { Router } from '../src/routing.js';

const dir = 'public/data/jay-peak/';
const R = JSON.parse(readFileSync(`${dir}resort.json`));
if (!R.graph) { const g = JSON.parse(readFileSync(`${dir}graph.json`)); R.graph = g.graph ?? g; }
const b = readFileSync(`${dir}terrain.bin`);
const geo = new Geo(R, new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength)));
const runs = R.trails.map((t, i) => ({ ...t, i })).filter((t) => t.pts?.length >= 4 && !t.hide);
const start = (t) => ({ x: t.pts[0], y: t.pts[1] }), end = (t) => ({ x: t.pts.at(-2), y: t.pts.at(-1) });

describe('what directions keep between questions', () => {
  it('changes no answer', () => {
    const one = new Router(R, geo);
    let ok = 0;
    for (let i = 0; i < 48; i++) {
      const from = start(runs[(i * 7) % runs.length]), to = end(runs[(i * 13 + 5) % runs.length]);
      const opts = { maxDiff: i % 4, tol: ['low', 'normal', 'high'][i % 3], closed: new Set(i % 2 ? [`t${runs[(i * 3) % runs.length].i}`, 'l0'] : []),
        waits: i % 5 ? undefined : { 1: 600 }, unofficial: i % 6 === 0 };
      const kept = one.route(from, to, opts), fresh = new Router(R, geo).route(from, to, opts);
      expect(kept).toEqual(fresh);
      expect(one.wayOn(to, opts)).toEqual(new Router(R, geo).wayOn(to, opts));
      ok += kept.ok;
    }
    expect(ok).toBeGreaterThan(20);
  }, 30_000);   // two new routers for each of 48 questions: over 3 s on GitHub's machines

  it('looks again for a way on inside the limit, without what the first look kept', () => {
    // from the place (0) a steep 40 m join and "Home" to the lift (2), or the long green way round
    const nodes = [[0, 0, 1022], [40, 0, 1000], [40, 1600, 900], [40, 3000, 1500]];
    const edges = [{ a: 0, b: 1, k: 'x', r: -1, len: 40 }, { a: 1, b: 2, k: 'p', r: 0, len: 1600 },
      { a: 0, b: 2, k: 'p', r: 1, len: 6000 }, { a: 2, b: 3, k: 'l', r: 0, len: 1500 }]
      .map((e) => ({ bi: false, ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
    const small = { trails: [{ id: 0, name: 'Home', d: 0 }, { id: 1, name: 'Long Way', d: 0 }], lifts: [{ id: 0, name: 'Chair', dur: 400 }], graph: { nodes, edges } };
    const r = new Router(small, { elev: (x) => 1022 - 0.55 * Math.min(40, Math.max(0, x)) });
    const opts = { maxDiff: 0, closed: new Set(), tol: 'none' };
    expect(r.route({ node: 0 }, { node: 2 }, opts).steps.map((s) => s.name)).toContain('Home');
    expect(r.wayOn({ node: 0 }, opts).steps.map((s) => s.name)).toContain('Long Way');
  });

  it('gives someone standing on a left-out link a way, also after it was left out for someone else', () => {
    // a 200 m link at about 39 degrees between two green runs, and the lift below them
    const nodes = [[0, 0, 1160], [200, 0, 1000], [200, 1600, 900], [200, 3000, 1500]];
    const edges = [{ a: 0, b: 1, k: 'x', r: -1, len: 200 }, { a: 1, b: 2, k: 'p', r: 0, len: 1600 }, { a: 2, b: 3, k: 'l', r: 0, len: 1500 }]
      .map((e) => ({ bi: false, ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
    const small = { trails: [{ id: 0, name: 'Home', d: 0 }], lifts: [{ id: 0, name: 'Chair', dur: 400 }], graph: { nodes, edges } };
    const r = new Router(small, { elev: (x) => 1160 - 0.8 * Math.min(200, Math.max(0, x)) });
    const opts = { maxDiff: 0, closed: new Set(), tol: 'none' };
    for (let again = 0; again < 2; again++) {
      expect(r.route({ node: 0 }, { node: 2 }, opts).ok).toBe(false);
      const on = r.route({ x: 100, y: 0 }, { node: 2 }, opts), to = r.route({ node: 0 }, { x: 100, y: 0 }, opts);
      expect([on.ok, on.over.length, to.ok, to.over.length]).toEqual([true, 1, true, 1]);
    }
  });

  it('finds the nearest runs as a look at every edge does', () => {
    const r = new Router(R, geo), all = new Router(R, geo);
    all.boxes = new Float64Array(4 * all.edges.length).map((_, i) => (i % 2 ? Infinity : -Infinity));   // no edge is skipped for being far
    for (const t of runs) for (const near of [0, 45]) {
      const p = { x: t.pts[0] + 60, y: t.pts[1] - 90 };
      expect(r._snaps(p.x, p.y, near, 1000)).toEqual(all._snaps(p.x, p.y, near, 1000));
    }
  });
});
