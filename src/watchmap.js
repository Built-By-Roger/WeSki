// The small map of the mountain for the Apple Watch (#312, docs/WATCH_PLAN.md). Sent once when a mountain opens, as a
// file; after that the watch only gets positions (src/watchlink.js). Also which way is up on that map: downhill along
// the run you are on, or the way the lift is going. Pure functions, tested in tests/watchmap.test.js.
// Map metres throughout: x east, y NORTH (row 0 of the heights is the south edge, src/geo.js).
import { nearestOnLine, lineLength } from './geo.js';
import { runColor, scheme } from './rating.js';

/** Shape of the map file. A watch shows no map for a newer one it does not know. */
export const WATCH_MAP_V = 1;
const SIMPLIFY = 4;      // metres a simplified line may stray: under one point on the watch at its closest zoom
const SHADE_MAX = 112;   // cells on the longer side of the hill shading

/** Ramer-Douglas-Peucker on a flat [x, y, ...] line. */
export function simplify(pts, tol = SIMPLIFY) {
  const n = pts.length / 2;
  if (n < 3) return pts.slice();
  const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1;
  const stack = [[0, n - 1]];
  while (stack.length) {
    const [a, b] = stack.pop();
    const ax = pts[2 * a], ay = pts[2 * a + 1], dx = pts[2 * b] - ax, dy = pts[2 * b + 1] - ay, l2 = dx * dx + dy * dy;
    let far = 0, at = 0;
    for (let i = a + 1; i < b; i++) {
      const px = pts[2 * i] - ax, py = pts[2 * i + 1] - ay, k = l2 ? Math.min(1, Math.max(0, (px * dx + py * dy) / l2)) : 0;
      const d = Math.hypot(px - dx * k, py - dy * k);
      if (d > far) { far = d; at = i; }
    }
    if (far > tol) { keep[at] = 1; stack.push([a, at], [at, b]); }
  }
  const out = [];
  for (let i = 0; i < n; i++) if (keep[i]) out.push(pts[2 * i], pts[2 * i + 1]);
  return out;
}

/** Whole metres, each point as the step from the one before (the first as it is): about half the size. */
export function packLine(pts) {
  const out = []; let px = 0, py = 0;
  for (let i = 0; i < pts.length; i += 2) {
    const x = Math.round(pts[i]), y = Math.round(pts[i + 1]);
    if (i && x === px && y === py) continue;
    out.push(x - px, y - py); px = x; py = y;
  }
  return out;
}

/** Corner points of the outline around everything drawn (convex hull): what the watch keeps the view inside. */
export function hull(points) {
  const p = [...points].sort((a, b) => a[0] - b[0] || a[1] - b[1]);
  if (p.length < 3) return p.flat();
  const turn = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
  const half = (list) => {
    const h = [];
    for (const q of list) { while (h.length > 1 && turn(h[h.length - 2], h[h.length - 1], q) <= 0) h.pop(); h.push(q); }
    h.pop(); return h;
  };
  return [...half(p), ...half(p.reverse())].flat();
}

const b64 = (bytes) => { let s = ''; for (let i = 0; i < bytes.length; i += 4096) s += String.fromCharCode(...bytes.subarray(i, i + 4096)); return btoa(s); };

/** The ground's slope on a coarse grid, one signed byte each east and north (100 = 45 degrees): the watch lights the
 *  hills from these, always from the same side of its screen however the map is turned. */
export function slopes(geo, max = SHADE_MAX) {
  const cell = Math.max(geo.g.cell, Math.max(geo.W, geo.H) / (max - 1));
  const w = Math.floor(geo.W / cell) + 1, h = Math.floor(geo.H / cell) + 1, out = new Int8Array(w * h * 2);
  const byte = (v) => Math.max(-127, Math.min(127, Math.round(v * 100)));
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const x = i * cell, y = j * cell, e = cell * 0.6, k = 2 * (j * w + i);
    out[k] = byte((geo.elev(x + e, y) - geo.elev(x - e, y)) / (2 * e));
    out[k + 1] = byte((geo.elev(x, y + e) - geo.elev(x, y - e)) / (2 * e));
  }
  return { w, h, cell: Math.round(cell * 100) / 100, d: b64(new Uint8Array(out.buffer)) };
}

/** The whole file: {v, id, name, hull, lift (colour), runs: [{i, c, p}], lifts: [{i, p}], shade}. `i` is the run's or lift's id. */
export function watchMap(resort, geo, placeId = resort.id) {
  const runs = [], lifts = [], ends = [];
  const line = (pts) => { const s = simplify(pts); for (let i = 0; i < s.length; i += 2) ends.push([Math.round(s[i]), Math.round(s[i + 1])]); return packLine(s); };
  for (const r of resort.trails) if (!r.hide && r.pts?.length >= 4 && Number.isInteger(r.id)) runs.push({ i: r.id, c: runColor(resort, r), p: line(r.pts) });
  for (const l of resort.lifts) if (!l.hide && l.pts?.length >= 4 && Number.isInteger(l.id)) lifts.push({ i: l.id, p: line(l.pts) });
  const body = { v: WATCH_MAP_V, name: String(resort.name || '').slice(0, 60), hull: hull(ends), lift: scheme(resort).lift, runs, lifts, shade: slopes(geo) };
  return { id: `${placeId}-${hash(JSON.stringify(body))}`, ...body };
}

/** A short stamp of a text, so a corrected map counts as a new one (FNV-1a; not for anything secret). */
export function hash(s) {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 0x01000193); }
  return (h >>> 0).toString(36);
}

// ---------- which way is up

const AHEAD = 180, BEHIND = 50;    // metres of the run that give its direction: bends shorter than this do not turn the map
const FLAT = 0.05;                 // a slope under 5% has no downhill worth turning for
const IGNORE = 6;                  // degrees: smaller changes leave the map still
const EASE_S = 2.5;                // seconds: how quickly the map turns to a new direction
const deg = (dx, dy) => ((Math.atan2(dx, dy) * 180) / Math.PI + 360) % 360;
/** From a to b the short way round, in degrees (-180 to 180). */
export const turnBetween = (a, b) => ((b - a + 540) % 360) - 180;

function pointAt(pts, d) {
  for (let i = 0; i + 3 < pts.length; i += 2) {
    const l = Math.hypot(pts[i + 2] - pts[i], pts[i + 3] - pts[i + 1]);
    if (d <= l || i + 5 >= pts.length) { const k = l ? Math.min(1, Math.max(0, d / l)) : 0; return [pts[i] + (pts[i + 2] - pts[i]) * k, pts[i + 1] + (pts[i + 3] - pts[i + 1]) * k]; }
    d -= l;
  }
  return [pts[0], pts[1]];
}

/** Downhill along this run at (x, y), in compass degrees, or null where it doubles back on itself. Run points go downhill. */
export function runHeading(pts, x, y) {
  const len = lineLength(pts), on = nearestOnLine(pts, x, y).along;
  const to = Math.min(len, Math.max(on, 0) + AHEAD), from = Math.max(0, Math.min(on - BEHIND, to - AHEAD));
  const a = pointAt(pts, from), b = pointAt(pts, to), dx = b[0] - a[0], dy = b[1] - a[1];
  return Math.hypot(dx, dy) < 0.25 * (to - from) || to - from < 5 ? null : deg(dx, dy);
}

/** The way this lift is carrying you (lift points go from the bottom to the top). */
export function liftHeading(pts, down) {
  const n = pts.length, dx = pts[n - 2] - pts[0], dy = pts[n - 1] - pts[1];
  return deg(down ? -dx : dx, down ? -dy : dy);
}

/** Straight downhill on the ground at (x, y), or null on the flat. */
export function groundHeading(geo, x, y, r = 30) {
  const gx = (geo.elev(x + r, y) - geo.elev(x - r, y)) / (2 * r), gy = (geo.elev(x, y + r) - geo.elev(x, y - r)) / (2 * r);
  return Math.hypot(gx, gy) < FLAT ? null : deg(-gx, -gy);
}

/** The direction at the top of the watch's map, turned smoothly. Kept where nothing says better (flat, no position). */
export class WayUp {
  constructor() { this.deg = null; this.at = 0; }
  /** me {x, y} | null; run {pts} | null; lift {pts} | null with ride {down}; geo; now in ms */
  update({ me, run, lift, ride, geo, now }) {
    if (!me) return Math.round(this.deg ?? 0);
    const want = lift ? liftHeading(lift.pts, ride?.down) : (run && runHeading(run.pts, me.x, me.y)) ?? groundHeading(geo, me.x, me.y);
    const dt = Math.max(0, (now - this.at) / 1000); this.at = now;
    if (want == null) return Math.round(this.deg ?? 0);
    if (this.deg == null || dt > 30) this.deg = want;
    else {
      const d = turnBetween(this.deg, want);
      if (Math.abs(d) > IGNORE) this.deg = (this.deg + d * (1 - Math.exp(-dt / EASE_S)) + 360) % 360;
    }
    return Math.round(this.deg) % 360;
  }
}

/** The day's ups and downs as a small mountain drawing: heights 0 to 99, at most `n`, from the tracker's points. */
export function dayProfile(points, n = 60) {
  if (!points || points.length < 10) return null;
  const pick = [], m = Math.min(n, points.length);
  for (let i = 0; i < m; i++) pick.push(points[Math.round((i * (points.length - 1)) / (m - 1))][3]);
  const lo = Math.min(...pick), hi = Math.max(...pick);
  return hi - lo < 20 ? null : pick.map((z) => Math.round(((z - lo) / (hi - lo)) * 99));
}

