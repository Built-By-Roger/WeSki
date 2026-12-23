// What a skier cannot reach on a map, by the app's own directions at the expert limit (method: reach-aerial.md).
//   node tools/bulk/reach.mjs <id> ...
// Prints one JSON object: { id: { runs: { osm: { name, len, in, out } }, lifts: { osm: { name, top, foot } } } }.
//   in   metres of the run that no lift top leads to; out: metres of it from whose foot no lift can be reached
//   top  true: no run can be reached from the lift's top; foot: no run leads to its foot
// "Reach" means on ski, or with at most 300 m of walking and 25 m of climbing in all. Reads public/data only.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Geo } from '../../src/geo.js';
import { Router } from '../../src/routing.js';

const DATA = join(import.meta.dirname, '../../public/data'), WALK = 300, CLIMB = 25;
const opts = { maxDiff: 3, closed: new Set(), tol: 'normal' };

/** The nodes within WALK and CLIMB of the sources, each kept with its best pairs of (walked, climbed). */
function flood(r, src, back, skip = () => false) {
  const best = new Map(), q = src.map((n) => [n, 0, 0]);
  for (const n of src) best.set(n, [[0, 0]]);
  for (let i = 0; i < q.length; i++) {
    const [n, w, c] = q[i];
    if (!best.get(n).some((l) => l[0] === w && l[1] === c)) continue; // a better way was found since
    for (const m of r.out[n]) {
      const e = r.edges[m.e];
      if (skip(e) || r.blocked(e, opts)) continue;
      const g = r.leg(e, back ? !m.rev : m.rev, e.len, opts);
      if (!g) continue;
      const W = Math.round(w + (e.k === 'w' ? e.len : 0)), C = Math.round((c + (g.up || 0)) * 10) / 10;
      const have = best.get(m.to) || [];
      if (W > WALK || C > CLIMB || have.some((l) => l[0] <= W && l[1] <= C)) continue;
      best.set(m.to, [...have.filter((l) => !(W <= l[0] && C <= l[1])), [W, C]]);
      q.push([m.to, W, C]);
    }
  }
  return best;
}

export function reach(R, geo = null) {
  const r = new Router(R, geo), rides = r.edges.filter((e) => e.k === 'l');
  const tops = (es) => [...new Set(es.flatMap((e) => (e.bi ? [e.b, e.a] : [e.b])))];
  const feet = (es) => [...new Set(es.flatMap((e) => (e.bi ? [e.a, e.b] : [e.a])))];
  const from = flood(r, tops(rides), false), to = flood(r, feet(rides), true), runs = {}, lifts = {};
  R.trails.forEach((t, i) => {
    const es = r.edges.filter((e) => e.k === 'p' && e.r === i);
    if (t.hide || t.unof || !es.length) return;
    const lost = (seen, end) => Math.round(es.reduce((s, e) => s + (seen.has(e[end]) ? 0 : e.len), 0));
    const o = { name: t.name || null, len: Math.round(es.reduce((s, e) => s + e.len, 0)), in: lost(from, 'a'), out: lost(to, 'b') };
    if (o.in || o.out) runs[t.osm ?? `#${i}`] = o;
  });
  const onRun = new Set(r.edges.filter((e) => e.k === 'p' && !r.blocked(e, opts)).flatMap((e) => [e.a, e.b]));
  const finds = (seen) => [...seen.keys()].some((n) => onRun.has(n));
  R.lifts.forEach((l, i) => {
    const es = rides.filter((e) => e.r === i), own = (e) => e.k === 'l' && e.r === i;
    if (l.hide || !es.length) return;
    const top = !finds(flood(r, tops(es), false, own)), foot = !finds(flood(r, feet(es), true, own));
    if (top || foot) lifts[l.osm ?? `#${i}`] = { name: l.name || null, top, foot };
  });
  return { runs, lifts };
}

if (process.argv[1] === import.meta.filename) {
  const out = {};
  for (const id of process.argv.slice(2)) {
    const file = (f) => join(DATA, id, f), R = JSON.parse(readFileSync(file('resort.json')));
    if (!R.graph) R.graph = JSON.parse(readFileSync(file('graph.json')));
    const b = existsSync(file('terrain.bin')) && readFileSync(file('terrain.bin'));
    out[id] = reach(R, b ? new Geo(R, new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength))) : null);
  }
  console.log(JSON.stringify(out, null, 1));
}
