#!/usr/bin/env node
// Trips after a correction of a map: does anyone get more ground above their level, or a much longer way? (#841, 2026-12-25: with
// the true, faster ride time of a chair the directions sometimes choose it and a harder run behind it. A count from the lift tops
// only had missed most of these: a chair that changed is ridden from its bottom.)
//   node tools/compare_trips.mjs <map folder before> <map folder after> [--app <folder with the src/ of another release>]
// Every trip at all four levels: from each lift's top to each lift's bottom, and from each lift's bottom to each other lift's top.
// Run it twice: with the app of today, and with --app for the release people have on their phones (git worktree add <folder> v1.3.0).
// An old way that only exists because of an impossible time (a lift faster than FASTEST in tools/lift_tags.py) does not count as
// "before": Val Gardena's Col Raiser gondola once took 8 seconds, and 31 trips had 36 m less red ground because of it.
// Each trip starts and ends where the lift ends on that map: a correction may move a lift's top to where people let go of it.
// "Harder" is more metres above the level without ground of a still harder kind going away. Ends with 1 when a trip is harder or lost.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { joinGraph } from './graph_split.mjs';

const LEVELS = ['green', 'blue', 'black', 'expert'], LONGER = 300, METRE = 1;
const ON_FOOT = new Set(['walk', 'up', 'cross', 'join', 'link']);

function load(dir, { Geo, Router }) {
  let R = JSON.parse(readFileSync(`${dir}/resort.json`));
  if (!R.graph) R = joinGraph(R, JSON.parse(readFileSync(`${dir}/graph.json`)));
  const b = readFileSync(`${dir}/terrain.bin`);
  return { R, router: new Router(R, new Geo(R, new Uint16Array(b.buffer, b.byteOffset, b.byteLength / 2))) };
}

/** Metres one level above the skier's, and metres two or more above. */
function above(p, level) {
  const m = [0, 0];
  for (const s of p.over ?? []) m[(s.lvl ?? level + 1) - level > 1 ? 1 : 0] += s.dist;
  return m;
}
const onFoot = (p) => p.steps.reduce((n, s) => n + (ON_FOOT.has(s.kind) ? s.time || 0 : 0), 0);

const ways = (p) => p.steps.map((s) => [s.kind, s.name, Math.round(s.dist)]);

function why(p, q, less) {
  if (less) return 'less hard ground';
  if (JSON.stringify(ways(p)) === JSON.stringify(ways(q))) return 'the same way with slower lifts';
  if (q.climb < p.climb - METRE) return 'less climbing';
  return onFoot(q) < onFoot(p) - 1 ? 'less on foot' : 'no reason found';
}

/** The lifts of a map's directions, each under a key that is the same on the map before and after: its way, and which ride of it. */
function rides({ R, router }) {
  const seen = new Map();
  return new Map(router.edges.filter((e) => e.k === 'l').map((e) => {
    const way = R.lifts[e.r].osm ?? e.r, n = seen.get(way) ?? 0;
    seen.set(way, n + 1);
    return [`${way}/${n}`, e];
  }));
}

/** {trips, harder: [{from, to, level, one: [before, after], two: [before, after], lifts}], easier, longer: [{from, to, level, min, why}], lost} */
export function compareTrips(before, after) {
  const old = rides(before), now = rides(after), lifts = [...old.values()], name = (e) => before.R.lifts[e.r].name;
  const then = new Map([...old].map(([key, e]) => [e, now.get(key) ?? e]));
  const out = { trips: 0, harder: [], easier: 0, longer: [], lost: [] };
  for (const up of [false, true]) for (let level = 0; level < 4; level++) for (const s of lifts) for (const t of lifts) {
    if (up && s === t) continue;
    const ends = (s, t) => [{ node: up ? s.a : s.b }, { node: up ? t.b : t.a }], opts = { maxDiff: level, tol: 'normal', closed: new Set() };
    const p = before.router.route(...ends(s, t), opts), q = after.router.route(...ends(then.get(s), then.get(t)), opts);
    out.trips++;
    const trip = { from: `${name(s)} (${up ? 'bottom' : 'top'})`, to: `${name(t)} (${up ? 'top' : 'bottom'})`, level };
    if (p.ok && !q.ok) out.lost.push(trip);
    if (!p.ok || !q.ok) continue;
    const a = above(p, level), b = above(q, level), one = b[0] - a[0], two = b[1] - a[1];
    if (two > METRE || one > METRE && two >= -METRE) out.harder.push({ ...trip, one: [a[0], b[0]], two: [a[1], b[1]], lifts: q.steps.filter((x) => x.kind === 'lift').map((x) => x.name) });
    if (one < -METRE || two < -METRE) out.easier++;
    if (q.time > p.time + LONGER) out.longer.push({ ...trip, min: [p.time / 60, q.time / 60], why: why(p, q, one + two < -METRE) });
  }
  return out;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const args = process.argv.slice(2), i = args.indexOf('--app'), app = i < 0 ? resolve(import.meta.dirname, '..') : resolve(args.splice(i, 2)[1]);
  if (args.length !== 2) { console.error('node tools/compare_trips.mjs <map folder before> <map folder after> [--app <folder>]'); process.exit(2); }
  const classes = { ...await import(pathToFileURL(`${app}/src/geo.js`)), ...await import(pathToFileURL(`${app}/src/routing.js`)) };
  const [before, after] = args.map((d) => load(d, classes)), r = compareTrips(before, after), m = (x) => Math.round(x);
  const most = (k) => m(Math.max(0, ...r.harder.map((t) => t[k][1] - t[k][0]))), reasons = Map.groupBy(r.longer, (t) => t.why);
  console.log(`${after.R.id}: ${r.trips} trips, ${r.lost.length} lost; ${r.harder.length} with more ground above the level (at most ${most('one')} m one level, ${most('two')} m two levels), ${r.easier} with less; `
    + `${r.longer.length} over 5 minutes longer${[...reasons].map(([k, v]) => `, ${v.length} ${k}`).join('')}`);
  for (const t of r.lost) console.log(`   LOST ${LEVELS[t.level]}: ${t.from} > ${t.to}`);
  for (const t of r.harder) console.log(`   HARDER ${LEVELS[t.level]}: ${t.from} > ${t.to}, one level ${m(t.one[0])} > ${m(t.one[1])} m, two levels ${m(t.two[0])} > ${m(t.two[1])} m, by ${t.lifts.join(', ')}`);
  for (const t of reasons.get('no reason found') ?? []) console.log(`   LONGER ${LEVELS[t.level]}: ${t.from} > ${t.to}, ${t.min.map((x) => x.toFixed(1)).join(' > ')} min`);
  process.exit(r.harder.length || r.lost.length ? 1 : 0);
}
