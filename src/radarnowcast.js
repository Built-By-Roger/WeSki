// The nowcast bridge on the radar card (docs/RADAR.md, "Nowcast"): the live radar and the model's forecast are
// different sources, so the picture used to jump at "now". Here the last live radar pictures say how the weather is
// moving; the newest picture is carried on along that motion for the first two hours, and blended into the model's
// pictures between one and two hours ahead. Pure functions on the grids of src/radar.js ({ dbz, snow, n }), run on
// the phone (src/radarview.js), tested in tests/radarnowcast.test.js.

export const NC_STEP_MIN = 15;     // the slider's step
export const NC_FADE = [60, 120];  // minutes after the last radar picture: nowcast alone before, model alone after
const COARSE = 4;                  // motion is measured on 4 km squares (the grids are 1 km a pixel)
const MAX_KMH = 150;               // faster than this is not weather moving: a failed match
const MIN_WET = 12;                // squares with precipitation, in both pictures, needed to measure motion
const BLOCKS = 3;                  // the picture is split 3 x 3 for the local motion around the overall one

/** A grid's strength averaged over f x f squares (0 where dry), side m = floor(n / f). */
export function coarsen(grid, f = COARSE) {
  const { dbz, n } = grid, m = Math.floor(n / f), out = new Float32Array(m * m);
  for (let y = 0; y < m * f; y++) for (let x = 0; x < m * f; x++) out[Math.floor(y / f) * m + Math.floor(x / f)] += dbz[y * n + x];
  for (let i = 0; i < out.length; i++) out[i] /= f * f;
  return { v: out, m };
}

const wetCount = (c, x0 = 0, y0 = 0, x1 = c.m, y1 = c.m) => {
  let k = 0;
  for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) if (c.v[y * c.m + x] > 1) k++;
  return k;
};

/** Mean squared difference between b and a moved by (dx, dy) squares, over the part they share inside the window. */
function err(a, b, dx, dy, x0, y0, x1, y1) {
  const m = a.m;
  let s = 0, k = 0;
  for (let y = Math.max(y0, dy); y < Math.min(y1, m + dy); y++) {
    for (let x = Math.max(x0, dx); x < Math.min(x1, m + dx); x++) {
      const d = b.v[y * m + x] - a.v[(y - dy) * m + (x - dx)];
      s += d * d; k++;
    }
  }
  return k ? s / k : Infinity;
}

/** The sub-square position of a minimum from its two neighbours (a parabola through three errors). */
const vertex = (l, c, r) => { const d = l - 2 * c + r; return d > 0 ? Math.max(-0.5, Math.min(0.5, (l - r) / (2 * d))) : 0; };

/**
 * How far the weather moved from picture a to picture b (coarse grids from coarsen()), in squares: the shift with the
 * smallest difference, searched within `reach` squares around (cx, cy), with a sub-square fit. Null when the best
 * shift is at the edge of the search (faster than the search allows) or not clearly better than the others.
 */
export function matchShift(a, b, reach, win = [0, 0, a.m, a.m], cx = 0, cy = 0) {
  const [x0, y0, x1, y1] = win, side = 2 * reach + 1, e = new Float64Array(side * side);
  let best = -1, sum = 0, cnt = 0;
  for (let j = 0; j < side; j++) for (let i = 0; i < side; i++) {
    const v = err(a, b, cx + i - reach, cy + j - reach, x0, y0, x1, y1);
    e[j * side + i] = v;
    if (Number.isFinite(v)) { sum += v; cnt++; }
    if (best < 0 || v < e[best]) best = j * side + i;
  }
  const bi = best % side, bj = Math.floor(best / side);
  if (!cnt || bi === 0 || bj === 0 || bi === side - 1 || bj === side - 1) return null;
  const c = e[best], mean = sum / cnt;
  if (!(c < 0.75 * mean)) return null;
  const fx = vertex(e[best - 1], c, e[best + 1]), fy = vertex(e[best - side], c, e[best + side]);
  return { dx: cx + bi - reach + fx, dy: cy + bj - reach + fy, err: c, mean };
}

/**
 * The motion of the weather from the live radar grids (oldest first, with their times): an overall shift, refined in
 * 3 x 3 parts of the picture where they have enough precipitation. In pixels (1 km) per minute:
 * { u, v, field: [{ x, y, u, v }] (part centres in pixels) }, or null when it cannot be measured (too little
 * precipitation, an unclear match, two picture pairs that disagree, or faster than 150 km/h).
 */
export function motion(live) {
  const ok = (live || []).filter((f) => f && f.grid && Number.isFinite(Date.parse(f.time)));
  if (ok.length < 2) return null;
  const n = ok[0].grid.n, c = ok.map((f) => coarsen(f.grid)), m = c[0].m;
  const kmPerSq = COARSE;   // the grids are one pixel a kilometre
  const pairs = [];
  for (let k = 1; k < ok.length; k++) {
    const min = (Date.parse(ok[k].time) - Date.parse(ok[k - 1].time)) / 60e3;
    if (!(min >= 3 && min <= 45) || wetCount(c[k - 1]) < MIN_WET || wetCount(c[k]) < MIN_WET) continue;
    const reach = Math.max(2, Math.ceil((MAX_KMH / 60) * min / kmPerSq) + 1);
    const s = matchShift(c[k - 1], c[k], reach);
    if (s) pairs.push({ u: s.dx / min, v: s.dy / min, min, k });   // squares per minute
  }
  if (!pairs.length) return null;
  // two pairs must agree (within a third of the speed plus about 12 km/h), else the motion is not trusted
  if (pairs.length > 1) {
    const [p, q] = pairs.slice(-2), d = Math.hypot(p.u - q.u, p.v - q.v), sp = Math.hypot(q.u, q.v);
    if (d > sp / 3 + 0.05) return null;
  }
  const u = pairs.reduce((s, p) => s + p.u, 0) / pairs.length, v = pairs.reduce((s, p) => s + p.v, 0) / pairs.length;
  if (Math.hypot(u, v) * kmPerSq * 60 > MAX_KMH) return null;
  // local refinement on the newest pair: each part searched within 2 squares of the overall shift
  const last = pairs[pairs.length - 1], a = c[last.k - 1], b = c[last.k], field = [], bs = m / BLOCKS;
  for (let by = 0; by < BLOCKS; by++) for (let bx = 0; bx < BLOCKS; bx++) {
    const win = [Math.round(bx * bs), Math.round(by * bs), Math.round((bx + 1) * bs), Math.round((by + 1) * bs)];
    let bu = u, bv = v;
    if (wetCount(a, ...win) >= MIN_WET && wetCount(b, ...win) >= MIN_WET) {
      const s = matchShift(a, b, 2, win, Math.round(u * last.min), Math.round(v * last.min));
      // a part's own motion may differ from the overall one by at most half the overall speed (plus a little)
      if (s && Math.hypot(s.dx / last.min - u, s.dy / last.min - v) <= Math.hypot(u, v) / 2 + 0.03) { bu = s.dx / last.min; bv = s.dy / last.min; }
    }
    field.push({ x: ((bx + 0.5) * bs * n) / m, y: ((by + 0.5) * bs * n) / m, u: bu * kmPerSq, v: bv * kmPerSq });
  }
  return { u: u * kmPerSq, v: v * kmPerSq, field };
}

/** The motion at a pixel: the parts' motions blended by distance from their centres (bilinear between the centres). */
export function motionAt(mo, x, y) {
  const f = mo.field;
  if (!f || f.length !== BLOCKS * BLOCKS) return [mo.u, mo.v];
  const step = f[1].x - f[0].x, gx = Math.max(0, Math.min(BLOCKS - 1.0001, (x - f[0].x) / step)), gy = Math.max(0, Math.min(BLOCKS - 1.0001, (y - f[0].y) / step));
  const ix = Math.floor(gx), iy = Math.floor(gy), tx = gx - ix, ty = gy - iy, at = (i, j) => f[j * BLOCKS + i];
  const mix = (k) => (at(ix, iy)[k] * (1 - tx) + at(ix + 1, iy)[k] * tx) * (1 - ty) + (at(ix, iy + 1)[k] * (1 - tx) + at(ix + 1, iy + 1)[k] * tx) * ty;
  return [mix('u'), mix('v')];
}

/**
 * The grid carried on `minutes` along the motion: each pixel takes the value from where its air was that long before
 * (outside the picture: nothing known, so dry). Strength kept as it is; snow or rain carried with it.
 */
export function advect(grid, mo, minutes) {
  const { dbz, snow, n } = grid, out = { dbz: new Int8Array(n * n), snow: new Uint8Array(n * n), n };
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const [u, v] = motionAt(mo, x, y), sx = Math.round(x - u * minutes), sy = Math.round(y - v * minutes);
    if (sx < 0 || sy < 0 || sx >= n || sy >= n) continue;
    const i = y * n + x, j = sy * n + sx;
    out.dbz[i] = dbz[j]; out.snow[i] = snow[j];
  }
  return out;
}

/**
 * Two grids blended: `w` of b (0..1). Strength is mixed (dry counts as nothing), so the nowcast fades out as the model
 * fades in; snow or rain from whichever gives the cell more. Cells under `min` are dry.
 */
export function blend(a, b, w, min = 5) {
  const n = a.n, out = { dbz: new Int8Array(n * n), snow: new Uint8Array(n * n), n };
  for (let i = 0; i < n * n; i++) {
    const va = a.dbz[i] * (1 - w), vb = b.dbz[i] * w, v = Math.round(va + vb);
    if (v < min) continue;
    out.dbz[i] = v;
    out.snow[i] = va >= vb ? a.snow[i] : b.snow[i];
  }
  return out;
}

/** The model's grid at a time: the two pictures around it blended by time; null outside them. */
export function modelAt(frames, ms) {
  for (let k = 0; k < frames.length; k++) {
    const t = Date.parse(frames[k].time);
    if (t === ms) return frames[k].grid;
    if (t > ms) {
      if (!k) return null;
      const t0 = Date.parse(frames[k - 1].time);
      return blend(frames[k - 1].grid, frames[k].grid, (ms - t0) / (t - t0), 1);
    }
  }
  return null;
}

/** How much of the model a bridge picture `tau` minutes after the last radar picture shows (0..1). */
export const fadeAt = (tau, fade = NC_FADE) => Math.max(0, Math.min(1, (tau - fade[0]) / (fade[1] - fade[0])));

/**
 * The bridge pictures: every 15 minutes after the last radar picture until the model takes over. `last`: the newest
 * live { time, grid }; `mo`: motion() or null; `model`: the model's frames [{ time, grid }] in time order; `own`: the
 * nowcast pictures a source publishes itself ([{ time, grid }], Météo-France's), used instead of carrying the radar on;
 * `fade`: [nowcast alone until, model alone from] in minutes. Where there is no model picture the nowcast is shown only
 * up to the start of the fade. Returns [{ time, grid, w (share of the model), tau }], or [] when there is nothing to bridge with.
 */
export function bridge({ last, mo = null, model = [], own = null, fade = NC_FADE, step = NC_STEP_MIN }) {
  if (!last?.grid || !Number.isFinite(Date.parse(last.time)) || (!mo && !own?.length)) return [];
  const t0 = Date.parse(last.time), stepMs = step * 60e3, out = [];
  const ownAt = new Map((own || []).map((f) => [Date.parse(f.time), f.grid]));
  for (let t = Math.floor(t0 / stepMs) * stepMs + stepMs; t < t0 + fade[1] * 60e3; t += stepMs) {
    const tau = (t - t0) / 60e3, nc = own ? ownAt.get(t) : advect(last.grid, mo, tau);
    if (!nc) continue;
    const w = fadeAt(tau, fade), m = w > 0 ? modelAt(model, t) : null;
    if (w > 0 && !m) { if (tau > fade[0]) break; }
    out.push({ time: new Date(t).toISOString().replace(/\.\d+Z$/, 'Z'), grid: m ? blend(nc, m, w) : nc, w: m ? w : 0, tau });
  }
  return out;
}

/**
 * Is this forecast picture a source's own radar nowcast? Japan's JMA nowcast (k=n) and Austria's INCA (the Alps'
 * whole-area pictures, k=gs, #561). These are real nowcasts: the card shows them as "Nowcast" and the phone's own
 * nowcast is not made over them (Météo-France's comes separately, as `nowcast` in the radar answer).
 */
export const sourceNowcast = (f) => /(^|&)k=(n|gs)(&|$)/.test(f?.q || '');

/**
 * What the phone's nowcast is made from (src/radarview.js): the newest live picture, the motion of the last live
 * pictures, a source's own nowcast delivered apart (`own`, Météo-France), and the model frames it fades into. Null when
 * the card already has a source's nowcast among its frames (JMA, INCA: `srcNc`), for Japan, or when the motion cannot be
 * measured: the card then shows its frames as they are.
 */
export function nowcastParts(src, frames, own = [], measure = motion) {
  if (src === 'jp' || frames.some((f) => f.srcNc)) return null;
  const live = frames.filter((f) => !f.future), model = frames.filter((f) => f.future);
  const last = live[live.length - 1];
  if (!last) return null;
  if (own.length) return { last, own, model, fade: [120, 180], bytemp: last.bytemp };
  const mo = measure(live);
  return mo ? { last, mo, model, fade: NC_FADE, bytemp: last.bytemp } : null;
}
