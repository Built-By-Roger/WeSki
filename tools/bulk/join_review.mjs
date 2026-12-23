// What a skier meets at the known join problems of a map (tools/bulk/join-review.md). Reads files only, changes nothing.
//
//   python3 tools/check_connections.py --data <maps> --quiet --json conn.json <ids>
//   node tools/bulk/join_review.mjs <maps> conn.json <ids> > review.json
//
// <maps>/<id>/ holds resort.json with its graph joined (tools/graph_split.mjs) and terrain.bin. Uses the app's own directions.
//   joins  every long made-up join (ski over 150 m, walk over 300 m): climb on the way, steepest degrees, share further than
//          40 m from any run or path, lift-to-lift trips that take it and runs reached over it, each per skier's limit
//          (green, blue, black, expert), and "why" when it leads a skier wrong
//   runs   every piece of a dead end or a run no lift reaches: can the directions get in, and out again
import { readFileSync } from 'node:fs';
import { Geo } from '../../src/geo.js';
import { Router } from '../../src/routing.js';

const STEEP = [14, 22, 35, 45];   // degrees that go with green, blue, black, expert
const CLIMB = 15;                 // metres a "ski" join may climb on the way
const [maps, connFile, ...ids] = process.argv.slice(2);
const conn = JSON.parse(readFileSync(connFile));
const optsAt = (maxDiff) => ({ maxDiff, closed: new Set(), tol: 'normal' });

/** Cheapest way from node s to every node: the edge each was reached by (edge * 2, + 1 when taken backwards). */
function tree(r, s, opts) {
  const cost = new Float64Array(r.nodes.length).fill(Infinity), via = new Int32Array(r.nodes.length).fill(-1);
  const done = new Uint8Array(r.nodes.length), heap = [[0, s]];
  cost[s] = 0;
  while (heap.length) {
    const [, n] = heap[0], last = heap.pop();
    if (heap.length) {
      heap[0] = last;
      for (let i = 0, c; (c = 2 * i + 1) < heap.length; i = c) {
        if (c + 1 < heap.length && heap[c + 1][0] < heap[c][0]) c++;
        if (heap[c][0] >= heap[i][0]) break;
        [heap[c], heap[i]] = [heap[i], heap[c]];
      }
    }
    if (done[n]) continue;
    done[n] = 1;
    for (const o of r.out[n]) {
      const e = r.edges[o.e], m = r.blocked(e, opts) ? null : r.leg(e, o.rev, e.len, opts);
      if (!m || cost[n] + m.c >= cost[o.to]) continue;
      cost[o.to] = cost[n] + m.c;
      via[o.to] = o.e * 2 + (o.rev ? 1 : 0);
      heap.push([cost[o.to], o.to]);
      for (let i = heap.length - 1, p; i && heap[p = (i - 1) >> 1][0] > heap[i][0]; i = p) [heap[p], heap[i]] = [heap[i], heap[p]];
    }
  }
  return via;
}

/** The watched joins on the way from s to t. */
function joinsOn(r, via, s, t, watched) {
  const got = new Set();
  let n = t;
  while (n !== s && via[n] >= 0) {
    const i = via[n] >> 1, back = via[n] & 1, e = r.edges[i];
    if (watched.has(i) && (!back || e.k === 'w')) got.add(i);
    n = back ? e.b : e.a;
  }
  return n === s ? got : new Set();
}

/** Nodes reached from src, or (back) that lead to it. */
function flood(r, src, back) {
  const next = r.nodes.map(() => []), seen = new Uint8Array(r.nodes.length), todo = [...src], opts = optsAt(3);
  for (const e of r.edges) for (const rev of [false, true]) {
    if (!r.leg(e, rev, e.len, opts)) continue;
    const [a, b] = rev !== back ? [e.b, e.a] : [e.a, e.b];
    next[a].push(b);
  }
  todo.forEach((n) => { seen[n] = 1; });
  while (todo.length) for (const m of next[todo.pop()]) if (!seen[m]) { seen[m] = 1; todo.push(m); }
  return seen;
}

/** Is (x, y) within 40 m of a run or a drawn path? */
function besideRun(r, x, y) {
  return r.edges.some((e) => {
    if (e.k !== 'p' && !(e.k === 'w' && e.pts.length > 4)) return false;
    for (let i = 0; i + 3 < e.pts.length; i += 2) {
      const [ax, ay, bx, by] = e.pts.slice(i, i + 4), dx = bx - ax, dy = by - ay, len2 = dx * dx + dy * dy;
      const t = len2 ? Math.max(0, Math.min(1, ((x - ax) * dx + (y - ay) * dy) / len2)) : 0;
      if (Math.hypot(ax + t * dx - x, ay + t * dy - y) <= 40) return true;
    }
    return false;
  });
}

function review(id) {
  const R = JSON.parse(readFileSync(`${maps}/${id}/resort.json`)), b = readFileSync(`${maps}/${id}/terrain.bin`);
  const r = new Router(R, new Geo(R, new Uint16Array(b.buffer, b.byteOffset, b.byteLength / 2)));
  const label = (i) => R.trails[i].name || `way ${R.trails[i].osm}`, z = (n) => r.nodes[n][2];
  const places = new Set(R.pois.filter((p) => !['lift', 'lifttop'].includes(p.kind) && p.n >= 0).map((p) => p.n));
  const lifts = r.edges.filter((e) => e.k === 'l');
  const tops = new Set(lifts.flatMap((e) => (e.bi ? [e.a, e.b] : [e.b]))), bases = new Set(lifts.flatMap((e) => (e.bi ? [e.a, e.b] : [e.a])));
  const at = (n) => [...new Set(r.out[n].map((o) => r.edges[o.e]).filter((e) => e.k === 'p' || e.k === 'l')
    .map((e) => (e.k === 'p' ? label(e.r) : `lift ${R.lifts[e.r].name}`)))].join(' / ') || 'path';
  const levels = (n) => r.out[n].map((o) => r.edges[o.e]).filter((e) => e.k === 'p').map((e) => r.level(e.r));

  const joins = new Map();
  r.edges.forEach((e, i) => {
    if (e.r !== -1 || e.pts.length > 4 || places.has(e.a) || places.has(e.b)) return;
    if (!((e.k === 'x' && e.len > 150) || (e.k === 'w' && e.len > 300))) return;
    const p = r._profile(e.pts[0], e.pts[1], e.pts.at(-2), e.pts.at(-1)), step = p.len / (p.z.length - 1);
    let climb = 0, steep = 0, off = 0, n = 0;
    for (let k = 1; k < p.z.length; k++) climb += Math.max(0, p.z[k] - p.z[k - 1]);
    for (let k = 3; k < p.z.length; k++) steep = Math.max(steep, Math.abs(p.z[k] - p.z[k - 3]) / (3 * step));
    for (let q = 0; q <= p.len; q += 20, n++) {
      const t = q / p.len;
      if (!besideRun(r, e.pts[0] + (e.pts.at(-2) - e.pts[0]) * t, e.pts[1] + (e.pts.at(-1) - e.pts[1]) * t)) off++;
    }
    const steepest = Math.round(Math.atan(steep) * 180 / Math.PI), why = [];
    // whoever takes the join has skied the run before it and will ski the run after it: the harder of the two counts
    const level = Math.floor(Math.max(0, ...[e.a, e.b].map((m) => Math.min(...levels(m))).filter(Number.isFinite)));
    if (e.k === 'x' && steepest > STEEP[level]) why.push('steep');
    if (e.k === 'x' && Math.round(climb) > CLIMB) why.push('climb');
    joins.set(i, { kind: e.k === 'x' ? 'ski' : 'walk', from: at(e.a), to: at(e.b), len: Math.round(e.len), drop: Math.round(z(e.a) - z(e.b)),
      climb: Math.round(climb), steepest, off: +(off / n).toFixed(2), level, why, trips: [0, 0, 0, 0], runs: [{}, {}, {}, {}] });
  });
  if (joins.size) {
    const start = new Map();
    for (const e of r.edges) if (e.k === 'p' && (!start.has(e.r) || z(e.a) > z(start.get(e.r)))) start.set(e.r, e.a);
    for (let max = 0; max < 4; max++) for (const s of tops) {
      const via = tree(r, s, optsAt(max));
      for (const t of bases) for (const i of joinsOn(r, via, s, t, joins)) joins.get(i).trips[max]++;
      for (const [run, t] of start) {
        if (r.level(run) > max) continue;
        for (const i of joinsOn(r, via, s, t, joins)) joins.get(i).runs[max][run] = (joins.get(i).runs[max][run] || 0) + 1;
      }
    }
    // a run counts as reached over the join when that is the way from at least half the lift tops
    for (const j of joins.values()) j.runs = j.runs.map((c) => Object.keys(c).filter((run) => c[run] >= tops.size / 2).map(label));
  }

  const into = flood(r, tops, false), outOf = flood(r, bases, true), runs = [];
  R.trails.forEach((T, i) => {
    const n = T.name || `(unnamed run ${i})`, es = r.edges.filter((e) => e.k === 'p' && e.r === i);
    const problem = ['dead_end', 'unreachable'].filter((k) => conn[id][k].includes(n));
    if (!problem.length || !es.length) return;
    const top = es.reduce((m, e) => (z(e.a) > z(m) ? e.a : m), es[0].a), foot = es.reduce((m, e) => (z(e.b) < z(m) ? e.b : m), es[0].b);
    runs.push({ run: n, osm: T.osm, level: T.d, listed: !!T.ok, len: Math.round(T.len), problem, getsIn: !!into[top], getsOut: !!outOf[foot] });
  });
  return { joins: [...joins.values()], runs };
}

console.log(JSON.stringify(Object.fromEntries(ids.map((id) => [id, review(id)])), null, 1));
