// Lower run ends that go on past their last junction and stop in the open (tools/bulk/run-ends-aerial.md).
//   node tools/run_ends.mjs [<id>...]     lists them for the maps in public/data (all of them without an id)
// Checked by tests/run-ends.test.js against the known ones in tests/fixtures/run-ends.json.
//
// About half of the ends found are right (a run-out, a way to a house) or stop too short instead of too far, so this
// only points at places to look at. A junction is a place where the run shares a point with another run or a lift, or
// passes within 10 m of another run or 25 m of a lift station. The made-up joins of the build ("x" and "w" in the
// graph) are no junctions: nearly every end has one, which is why trim_ends in build_zones.py misses these.
import { existsSync, readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const TOUCH = 10;                 // another run this close is a junction
const CLEAR = 25;                 // an end this close to another run or a lift station has arrived
const MIN = 15, MAX = 150;        // how far past the junction (metres along the run)
const STATION = 60;               // an end this close to a lift station is not in the open, nor one this close to:
const PLACE = { food: 100, lodge: 100, parking: 120 };
const STEP = 4;

const pairs = (a) => { const o = []; for (let i = 0; i + 1 < a.length; i += 2) o.push([a[i], a[i + 1]]); return o; };
const dist = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const away = (p, l) => {
  let m = Infinity;
  for (let i = 1; i < l.length; i++) {
    const [ax, ay] = l[i - 1], dx = l[i][0] - ax, dy = l[i][1] - ay;
    const t = Math.max(0, Math.min(1, ((p[0] - ax) * dx + (p[1] - ay) * dy) / (dx * dx + dy * dy || 1)));
    m = Math.min(m, Math.hypot(ax + t * dx - p[0], ay + t * dy - p[1]));
  }
  return m;
};

/** [{ run, osm, name, m, at }]: m metres past the junction, `at` where the run ends (map metres). */
export function runEnds(R) {
  const T = R.trails, L = R.lifts, N = R.graph.nodes;
  const lines = T.map((t) => pairs(t.pts));
  const box = lines.map((l) => [Math.min(...l.map((p) => p[0])), Math.max(...l.map((p) => p[0])), Math.min(...l.map((p) => p[1])), Math.max(...l.map((p) => p[1]))]);
  const shown = (e) => (e.k === 'p' ? !T[e.r].hide : e.k === 'l' && !L[e.r].hide);
  const users = new Map(), stations = [];
  for (const e of R.graph.edges) {
    if (!shown(e)) continue;
    for (const n of [e.a, e.b]) {
      if (!users.has(n)) users.set(n, new Set());
      users.get(n).add(e.k + e.r);
      if (e.k === 'l') stations.push(N[n]);
    }
  }
  const joints = T.map(() => []);
  for (const [n, u] of users) if (u.size > 1) for (const k of u) if (k[0] === 'p') joints[+k.slice(1)].push(N[n]);
  const nearRun = (p, me, m) => {
    let best = Infinity;
    for (let j = 0; j < T.length; j++) {
      if (j === me || T[j].hide) continue;
      const b = box[j];
      if (p[0] >= b[0] - m && p[0] <= b[1] + m && p[1] >= b[2] - m && p[1] <= b[3] + m) best = Math.min(best, away(p, lines[j]));
    }
    return best;
  };
  const houses = (R.buildings || []).map((b) => pairs(b.pts));
  const inTheOpen = (p) => {
    if (stations.some((s) => dist(s, p) <= STATION)) return false;
    if ((R.pois || []).some((q) => dist([q.x, q.y], p) <= PLACE[q.kind])) return false;
    const by = houses.filter((h) => dist(h[0], p) < 300);
    return !(by.some((h) => Math.min(dist(h[0], p), away(p, h)) <= 50) && by.filter((h) => dist(h[0], p) < 100).length >= 2);
  };
  const out = [];
  for (let r = 0; r < T.length; r++) {
    if (T[r].hide || lines[r].length < 2) continue;
    const up = lines[r].slice().reverse(), p = up[0];   // runs are drawn from top to bottom
    if (nearRun(p, r, CLEAR) <= CLEAR || !inTheOpen(p)) continue;
    let m = 0, hit = false;
    for (let i = 1; i < up.length && !hit && m <= MAX; i++) {
      const a = up[i - 1], b = up[i], d = dist(a, b), n = Math.max(1, Math.ceil(d / STEP));
      for (let k = 1; k <= n && !hit; k++) {
        const q = [a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n];
        hit = joints[r].some((j) => dist(j, q) <= STEP) || nearRun(q, r, TOUCH) <= TOUCH || stations.some((s) => dist(s, q) <= CLEAR);
        if (hit) m += d * k / n;
      }
      if (!hit) m += d;
    }
    if (hit && m >= MIN && m <= MAX) out.push({ run: r, osm: T[r].osm, name: T[r].name || '', m: Math.round(m), at: p });
  }
  return out;
}

/** The ends that are not on the list of known ones, or go on more than 10 m further than listed. */
export function newEnds(found, known = []) {
  const left = [...known];
  return found.filter((f) => {
    const i = left.findIndex((k) => k.osm === f.osm && f.m <= k.m + 10);
    if (i >= 0) left.splice(i, 1);
    return i < 0;
  });
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const ids = process.argv.length > 2 ? process.argv.slice(2) : JSON.parse(readFileSync('public/data/index.json', 'utf8')).map((x) => x.id);
  for (const id of ids) {
    const f = `public/data/${id}/resort.json`;
    if (!existsSync(f)) { console.log(`${id}: not on disk`); continue; }
    for (const e of runEnds(JSON.parse(readFileSync(f, 'utf8')))) console.log(`${id}: ${e.name || 'an unnamed run'} (${e.osm}) goes on ${e.m} m, ends at ${e.at.map(Math.round).join(', ')}`);
  }
}
