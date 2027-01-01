// The colour of the dotted outlines of wide slopes (OpenStreetMap piste areas): never easier than the runs in them.
import { cls } from './rating.js';
import { inPoly } from './terrainprep.js';

const STEP = 10;    // metres between the places looked at along a run
const PART = 50;    // a run of the outline's own name lies in it with this many metres, or with half its length

const bounds = (P) => {
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
  for (let i = 0; i < P.length; i += 2) {
    x0 = Math.min(x0, P[i]); x1 = Math.max(x1, P[i]); y0 = Math.min(y0, P[i + 1]); y1 = Math.max(y1, P[i + 1]);
  }
  return [x0, y0, x1, y1];
};

/** Metres of the line `pts` inside the closed polygon `poly`, and the line's whole length. */
function lengthIn(poly, pts) {
  let len = 0, all = 0;
  for (let i = 2; i < pts.length; i += 2) {
    const x = pts[i - 2], y = pts[i - 1], dx = pts[i] - x, dy = pts[i + 1] - y, L = Math.hypot(dx, dy), n = Math.ceil(L / STEP);
    all += L;
    for (let k = 0; k < n; k++) if (inPoly(poly, x + (dx * (k + 0.5)) / n, y + (dy * (k + 0.5)) / n)) len += L / n;
  }
  return [len, all];
}

/**
 * Colour class (src/rating.js) of each outline in R.areas. It starts from the class of the first shown run of the
 * outline's name, or the outline's own level without one, and is only ever made harder:
 *  - by the hardest shown piece of the run of its name that lies in it (a name often has pieces of different levels);
 *  - without such a piece, by the hardest run that has most of its length in it. Hidden, unofficial and guessed runs
 *    do not count there.
 */
export function outlineClasses(R) {
  const first = new Map(), named = new Map(), low = (s) => s.toLowerCase();
  for (const t of R.trails) {
    if (!t.name || t.hide) continue;
    if (!first.has(t.name)) first.set(t.name, t);
    if (!named.has(low(t.name))) named.set(low(t.name), []);
    named.get(low(t.name)).push(t);
  }
  const boxes = new Map();
  const boxOf = (t) => { if (!boxes.has(t)) boxes.set(t, bounds(t.pts)); return boxes.get(t); };
  return (R.areas || []).map((a) => {
    const today = cls(R, first.get(a.name) || a), A = bounds(a.pts);
    const near = (t) => { const b = boxOf(t); return b[0] <= A[2] && b[2] >= A[0] && b[1] <= A[3] && b[3] >= A[1]; };
    const share = (t) => (near(t) ? lengthIn(a.pts, t.pts) : [0, 1]);
    const own = (first.has(a.name) ? named.get(low(a.name)).filter((t) => t.name === a.name) : (a.name && named.get(low(a.name))) || [])
      .filter((t) => { const [len, all] = share(t); return len > 0 && (len >= PART || len * 2 > all); });
    if (own.length) return Math.max(today, ...own.map((t) => cls(R, t)));
    let c = today;
    // (only runs that would make it harder are measured, so this costs next to nothing)
    for (const t of R.trails) {
      if (t.hide || t.unof || t.u || cls(R, t) <= c || !near(t)) continue;
      const [len, all] = share(t);
      if (len * 2 > all) c = cls(R, t);
    }
    return c;
  });
}
