#!/usr/bin/env node
// Runs that can no longer be reached after a correction of a map (Sasquatch Mountain, 2026-12-23: a join was taken out and
// nothing led to Baby Bowl any more, while the trips between the lifts all still worked).
//   node tools/check_lost_runs.mjs <map folder before> <map folder after> [...more pairs]
// A map folder holds resort.json (with its graph inside, or graph.json beside it) and terrain.bin. For every shown run: could a
// skier get to its top from any lift before, and not now? Asked at all four levels and
// all three uphill settings, by the app's own rules. Ends with 1 when a run is lost.
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Geo } from '../src/geo.js';
import { Router } from '../src/routing.js';
import { joinGraph } from './graph_split.mjs';

const LEVELS = ['green', 'blue', 'black', 'expert'], UPHILL = ['low', 'normal', 'high'];   // the app's uphill settings

function load(dir) {
  let R = JSON.parse(readFileSync(`${dir}/resort.json`));
  if (!R.graph) R = joinGraph(R, JSON.parse(readFileSync(`${dir}/graph.json`)));
  const terrain = `${dir}/terrain.bin`;
  if (!existsSync(terrain)) throw new Error(`${terrain} is missing: the climbs cannot be judged without it`);
  const b = readFileSync(terrain);
  return { R, router: new Router(R, new Geo(R, new Uint16Array(b.buffer, b.byteOffset, b.byteLength / 2))) };
}

/** Every place a skier with this limit can get to from the lifts. */
function reached(router, maxDiff, tol) {
  const opts = { maxDiff, tol, closed: new Set(), farWalks: true };
  const seen = new Set(router.edges.filter((e) => e.k === 'l').flatMap((e) => [e.a, e.b])), todo = [...seen];
  while (todo.length) for (const o of router.out[todo.pop()]) {
    const e = router.edges[o.e];
    if (!seen.has(o.to) && !router.blocked(e, opts) && router.leg(e, o.rev, e.len, opts)) { seen.add(o.to); todo.push(o.to); }
  }
  return seen;
}

/** {run: {name, osm, top}} for the shown runs. Runs that share a way number and a name are told apart by their order. */
function tops({ R, router }) {
  const out = new Map(), high = new Map(), count = new Map();
  for (const e of router.edges) if (e.k === 'p') for (const n of [e.a, e.b]) if (!high.has(e.r) || router.nodes[n][2] > router.nodes[high.get(e.r)][2]) high.set(e.r, n);
  R.trails.forEach((t, r) => {
    if (t.hide || t.join || !high.has(r)) return;
    const id = `${t.osm}|${t.name ?? ''}`, nth = (count.get(id) ?? 0) + 1;
    count.set(id, nth);
    out.set(`${id}|${nth}`, { name: t.name || `run ${t.osm}`, osm: t.osm, d: t.d, top: high.get(r) });
  });
  return out;
}

/** The runs whose top could be reached in `before` and cannot in `after`: [{name, osm, d, levels: [0..3], uphill}], and those not on the map any more. */
export function lostRuns(before, after) {
  const a = tops(before), b = tops(after), asked = [0, 1, 2, 3].flatMap((m) => UPHILL.map((tol) => ({ m, tol, was: reached(before.router, m, tol), is: reached(after.router, m, tol) })));
  const lost = [], gone = [];
  for (const [id, t] of a) {
    const now = b.get(id);
    if (!now) { gone.push(t); continue; }
    const at = asked.filter((q) => q.was.has(t.top) && !q.is.has(now.top));
    if (at.length) lost.push({ name: t.name, osm: t.osm, d: t.d, levels: [...new Set(at.map((q) => q.m))], uphill: UPHILL.filter((u) => at.some((q) => q.tol === u)) });
  }
  return { lost, gone, checked: a.size };
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const dirs = process.argv.slice(2);
  if (!dirs.length || dirs.length % 2) { console.error('node tools/check_lost_runs.mjs <map folder before> <map folder after> [...more pairs]'); process.exit(2); }
  let bad = 0;
  for (let i = 0; i < dirs.length; i += 2) {
    const before = load(dirs[i]), after = load(dirs[i + 1]), { lost, gone, checked } = lostRuns(before, after);
    console.log(`${after.R.id}: ${checked} runs checked, ${lost.length} lost`);
    for (const r of lost) console.log(`   LOST ${r.name} (${r.osm}) for ${r.levels.map((m) => LEVELS[m]).join(', ')}, uphill setting ${r.uphill.join(', ')}`);
    for (const r of gone) console.log(`   not on the new map under this name: ${r.name} (${r.osm})`);
    bad += lost.length;
  }
  process.exit(bad ? 1 : 0);
}
