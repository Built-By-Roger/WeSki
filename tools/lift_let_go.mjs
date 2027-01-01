#!/usr/bin/env node
// Make on a built map the change that config "lift_unloading" with "end": true makes in a build (docs/MAP_CONFIG.md):
// a drag lift whose skiers let go before its end wheel, where the runs start.
//   node tools/lift_let_go.mjs <map folder in> <new folder out> <lift way number>...
// The ride and the "(top)" place end at the start of the runs, and the made-up links at the wheel go out. The drawn lift
// stays as it is. Prints the config entry for each lift, so that the next rebuild keeps the change.
import { cpSync, existsSync, readFileSync, realpathSync, writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { Geo } from '../src/geo.js';

const ON_LINE = 6, MIN = 15, MAX = 120, WALK = 120;   // metres, as in tools/build_data.py
const r1 = (v) => +v.toFixed(1);

/** Where p lies along a line: [metres away, metres along, whole length]. */
export function along(p, q) {
  let best = [Infinity, 0], s = 0;
  for (let i = 2; i < q.length; i += 2) {
    const dx = q[i] - q[i - 2], dy = q[i + 1] - q[i - 1], l = Math.hypot(dx, dy);
    const t = l ? Math.max(0, Math.min(1, ((p[0] - q[i - 2]) * dx + (p[1] - q[i - 1]) * dy) / (l * l))) : 0;
    const d = Math.hypot(q[i - 2] + t * dx - p[0], q[i - 1] + t * dy - p[1]);
    if (d < best[0]) best = [d, s + t * l];
    s += l;
  }
  return [...best, s];
}

/** The points of a line before `to` metres. */
function before(q, to) {
  const out = [q[0], q[1]];
  for (let i = 2, s = 0; i < q.length; i += 2) {
    s += Math.hypot(q[i] - q[i - 2], q[i + 1] - q[i - 1]);
    if (s >= to) break;
    out.push(q[i], q[i + 1]);
  }
  return out;
}

/** Change map R in place for one lift; returns { xy, short, runs, out } or throws with the reason. */
export function letGo(R, osm) {
  const G = R.graph, li = R.lifts.findIndex((l) => l.osm === osm), L = R.lifts[li];
  const no = (why) => { throw new Error(`lift ${osm}${L ? ` ${L.name}` : ''}: ${why}`); };
  if (!L) no('not on the map');
  if (L.kind !== 'surface') no('not a drag lift');
  const own = G.edges.filter((e) => e.k === 'l' && e.r === li);
  if (own.length !== 1 || own[0].bi) no('not one ride in one direction');
  const ride = own[0], wheel = ride.b, starts = new Map();
  R.trails.forEach((t, i) => {
    if (t.hide || t.unof) return;
    const [d, s, all] = along(t.pts, L.pts);
    if (d > ON_LINE || all - s < MIN || all - s > MAX) return;
    const n = G.edges.find((e) => e.k === 'p' && e.r === i).a;
    if (!starts.has(n)) starts.set(n, { n, s, all, runs: [] });
    starts.get(n).runs.push(t.name || `run ${t.osm}`);
  });
  if (starts.size !== 1) no(`${starts.size} places where runs start on its line, ${MIN} to ${MAX} m before the wheel`);
  const [{ n, s, all, runs }] = starts.values(), [x, y, z] = G.nodes[n];
  if (z <= G.nodes[ride.a][2]) no('the runs do not start above the bottom station');
  const touch = G.edges.filter((e) => e !== ride && (e.a === wheel || e.b === wheel));
  if (touch.some((e) => e.k !== 'x' && e.k !== 'w')) no('a run or another lift uses the end wheel');
  // a walk from the wheel to another lift's bottom station starts at the new place instead, if it is near enough
  const bottoms = new Set(G.edges.filter((e) => e.k === 'l').map((e) => e.a)), walks = [];
  for (const e of touch) {
    const o = e.a === wheel ? e.b : e.a, [ox, oy] = G.nodes[o], d = Math.hypot(ox - x, oy - y);
    if (G.edges.some((g) => g.k === 'w' && [g.a, g.b].includes(n) && [g.a, g.b].includes(o))) continue;   // there already
    if (e.k === 'w' && bottoms.has(o) && o !== n && d < WALK) walks.push({ ...e, a: n, b: o, len: r1(Math.max(d, 1)), pts: [x, y, ox, oy].map(r1) });
  }
  G.edges = [...G.edges.filter((e) => !touch.includes(e)), ...walks];
  Object.assign(ride, { b: n, pts: [...before(ride.pts, s), x, y].map(r1), len: r1(s), f: +(s / all).toFixed(4) });
  for (const p of R.pois) if (p.n === wheel) Object.assign(p, { n, x: r1(x), y: r1(y) });
  return { xy: [x, y], short: all - s, runs, out: touch.length - walks.length };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const [from, to, ...lifts] = process.argv.slice(2);
  if (!lifts.length || existsSync(to)) throw new Error('usage: lift_let_go.mjs <map folder> <new folder, not there yet> <lift way number>...');
  const R = JSON.parse(readFileSync(`${from}/resort.json`)), bin = readFileSync(`${from}/terrain.bin`);
  const geo = new Geo(R, new Uint16Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.byteLength))), cfg = {};
  for (const osm of lifts.map(Number)) {
    const c = letGo(R, osm), [lat, lon] = geo.toLatLon(...c.xy), runs = [...new Set(c.runs)].join(', ');
    console.log(`${osm}: the ride ends ${Math.round(c.short)} m before the wheel, where ${runs} start${c.runs.length > 1 ? '' : 's'}; ${c.out} links at the wheel out`);
    cfg[osm] = { at: [+lon.toFixed(6), +lat.toFixed(6)], end: true, why: '' };
  }
  cpSync(realpathSync(from), to, { recursive: true, dereference: true });   // files, never links back into the source
  writeFileSync(`${to}/resort.json`, JSON.stringify(R));
  console.log(JSON.stringify({ lift_unloading: cfg }));
}
