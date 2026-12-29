// What the terrain knows about one run, for the run card (issue #1023): length, drop, steepness, which way it faces and
// when it is in the sun. Pure numbers from the saved map, tested in tests/runfacts.test.js. They are facts beside the
// resort's rating and must never change it (docs/TRAIL_RATINGS.md). How each is measured: docs/MAP_LAYERS.md.
import { lineLength, pointAlong } from './geo.js';
import { sunAt, zonedMs, shadedAt } from './maplayers.js';

const DEG = 180 / Math.PI;
/**
 * The steepest part is the steepest 50 m of the run, measured along its line. The maps' height points are 14 to 33 m
 * apart, so a shorter stretch would show the error of a single point, and a longer one would hide a real headwall
 * (Mayrhofen's Harakiri and Killington's Outer Limits still read right at 50 m).
 */
const PITCH_M = 50;
const STEP_M = 10;
const JOIN_M = 100;         // two pieces of one run may be this far apart where it shares its way with another run
const GAP_M = 15;           // further apart than this, the straight line between two pieces is not the run
const SUN_POINTS = 16;      // places along the run looked at for the sun
const SUN_STEP = 10 * 60e3;
const SUN_MIN = 0.03;       // the sun barely grazing the snow counts as shade, as on the sun and shade layer

/** Does a piece belong to the run called n? A stretch two runs share carries both names. */
export const named = (t, n) => t.name === n || !!t.also?.includes(n);

/**
 * The whole run a piece belongs to, as one line from top to bottom: maps cut a run where others join it. The longest way
 * down through that piece over pieces of the same name that follow on from each other. An unnamed piece stands alone.
 * `name`: which run is meant, where the piece is shared by two.
 * { pts, pieces, gaps, whole }: gaps are the [from, to] metres along the line that are not on the run; whole is false when
 * the map has more of this run than the line holds.
 */
export function runLine(trails, piece, elev, name = piece.name) {
  const all = name ? trails.filter((t) => !t.hide && named(t, name)) : [piece];
  const top = new Map(all.map((t) => [t, elev(t.pts[0], t.pts[1])]));
  const follows = (a, b) => top.get(b) < top.get(a) && Math.hypot(b.pts[0] - a.pts.at(-2), b.pts[1] - a.pts.at(-1)) <= JOIN_M;
  // each step goes to a lower start, so this always ends; a piece's best way on is worked out once
  const longest = (next) => {
    const memo = new Map();
    const from = (t) => {
      if (!memo.has(t)) {
        const ways = all.filter((o) => next(t, o)).map(from);
        const best = ways.reduce((a, b) => (b.len > a.len ? b : a), { len: 0, list: [] });
        memo.set(t, { len: best.len + lineLength(t.pts), list: [t, ...best.list] });
      }
      return memo.get(t);
    };
    return from(piece).list;
  };
  const down = longest(follows), up = longest((a, b) => follows(b, a));
  const list = [...up.slice(1).reverse(), ...down];
  const gaps = [];
  let at = 0;
  list.forEach((t, i) => {
    const before = list[i - 1]?.pts, d = before ? Math.hypot(t.pts[0] - before.at(-2), t.pts[1] - before.at(-1)) : 0;
    if (d > GAP_M) gaps.push([at, at + d]);
    at += d + lineLength(t.pts);
  });
  return { pts: list.flatMap((t) => t.pts), pieces: list, gaps, whole: list.length === all.length };
}

/** The ground's slope around a point: metres of rise per metre to the east and to the north. */
const gradient = (elev, x, y, r = 20) => [(elev(x + r, y) - elev(x - r, y)) / (2 * r), (elev(x, y + r) - elev(x, y - r)) / (2 * r)];

/**
 * { len, drop, avg, steep, steepAt, faces } of a line: metres and degrees, steepAt how far from the top the steepest part
 * starts, faces 0..7 clockwise from north, or null where the run has no one direction. null for a line too short to measure.
 * Ground inside `gaps` (runLine) is not the run's, so no steepness is read there: steep is null when that leaves nothing.
 */
export function runShape(pts, elev, gaps = []) {
  const len = lineLength(pts);
  if (len < PITCH_M) return null;
  const n = Math.round(len / STEP_M), step = len / n;
  const z = [], face = [0, 0];
  let slopes = 0;
  for (let i = 0; i <= n; i++) {
    const [x, y] = pointAlong(pts, i * step), [gx, gy] = gradient(elev, x, y);
    z.push(elev(x, y));
    face[0] -= gx; face[1] -= gy; slopes += Math.hypot(gx, gy);
  }
  const span = Math.round(PITCH_M / step);
  let most = null, at = 0;
  for (let i = 0; i + span <= n; i++) {
    if (gaps.some(([a, b]) => i * step < b && (i + span) * step > a)) continue;
    if (most == null || z[i] - z[i + span] > most) { most = z[i] - z[i + span]; at = i; }
  }
  const drop = z[0] - z[n];
  // steeper ground counts for more; on nearly flat ground, or when the directions cancel out by half, no single one is true
  const one = slopes / (n + 1) > 0.05 && Math.hypot(...face) / slopes > 0.5;
  return {
    len, drop, avg: Math.atan2(drop, len) * DEG, steep: most == null ? null : Math.atan2(most, span * step) * DEG, steepAt: at * step,
    faces: one ? Math.round((Math.atan2(face[0], face[1]) * DEG + 360) / 45) % 8 : null,
  };
}

/**
 * When at least half of the run is in the sun on a day, under a clear sky: [[from, to], ...] in milliseconds. Counts the
 * slope's own direction and the shadows of higher ground on this map; ground outside the map, trees and clouds are not known.
 * o: { elev, W, H, zmax, date: 'YYYY-MM-DD', tz, lat, lon }
 */
export function runSun(pts, { elev, W, H, zmax, date, tz, lat, lon }) {
  const len = lineLength(pts), spots = [];
  for (let i = 0; i < SUN_POINTS; i++) {
    const [x, y] = pointAlong(pts, ((i + 0.5) / SUN_POINTS) * len), [gx, gy] = gradient(elev, x, y);
    spots.push({ x, y, z: elev(x, y), gx, gy, k: Math.hypot(gx, gy, 1) });
  }
  const start = zonedMs(`${date}T00:00`, tz), out = [];
  for (let ms = start; ms < start + 86400e3; ms += SUN_STEP) {
    const sun = sunAt(ms, lat, lon);
    if (sun.alt <= 0) continue;
    const e = Math.sin(sun.az) * Math.cos(sun.alt), n = Math.cos(sun.az) * Math.cos(sun.alt), u = Math.sin(sun.alt);
    const lit = spots.filter((p) => (u - p.gx * e - p.gy * n) / p.k > SUN_MIN && !shadedAt(elev, W, H, sun, p.x, p.y, p.z, zmax, 30)).length;
    if (lit * 2 < SUN_POINTS) continue;
    const last = out.at(-1);
    if (last && last[1] === ms) last[1] = ms + SUN_STEP; else out.push([ms, ms + SUN_STEP]);
  }
  return out;
}
