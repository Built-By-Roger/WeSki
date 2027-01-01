// Snow and rain from place to place (the layer "Snow and rain", docs/MAP_LAYERS.md): the server's grid of forecast amounts
// round a mountain (/api/snowmap, worker/snowmap.js) turned into what falls at any spot and height of the map, over any part
// of a day. Pure, no screen and no graphics code; tested in tests/fallmap.test.js. SkiMap.setLayer paints it.
//
// Every number comes from the forecast: how much falls from the grid, smoothly from point to point and never above or below
// the points it lies between; whether it is snow or rain from the height of the ground and the hour (snowShareAt).
import { hoursOf, snowShareAt, zonedMs } from './maplayers.js';

export const PLACES = 33, LEVELS = 32;   // the picture given to the graphics chip: places along each side, and heights
const MOST = 2;                          // the grid is never raised or lowered by more than this to agree with the summit's forecast
const clamp = (a, b, x) => Math.min(b, Math.max(a, x));

/** The server's answer if it can be used, else null. */
export function validGrid(g) {
  const ok = g?.v === 1 && Array.isArray(g.nodes) && g.nodes.length >= 2 && g.nodes.every((x, i) => Number.isFinite(x) && (!i || x > g.nodes[i - 1]))
    && Number.isFinite(g.t0) && [g.at?.lat, g.at?.lon, ...(g.at?.di || [NaN]), ...(g.at?.dj || [NaN])].every(Number.isFinite)
    && Array.isArray(g.cold) && Array.isArray(g.wet) && g.cold.length === g.wet.length;
  return ok ? g : null;
}

/** An hour's amount at one point of the grid: 0 and null stand for the whole hour. */
const cellOf = (row, p) => { const v = Array.isArray(row) ? row[p] : row; return v === 0 || Number.isFinite(v) ? v : null; };

/** Map metres to the picture: [u, v] in 0..1 across the grid, as two rows [per x, per y, constant]. */
export function gridPlace(g, geo) {
  const lo = g.nodes[0], wide = g.nodes.at(-1) - lo, { lat, lon, di, dj } = g.at;
  const o = geo.toLocal(lat, lon), a = geo.toLocal(lat + di[0], lon + di[1]), b = geo.toLocal(lat + dj[0], lon + dj[1]);
  const ax = a[0] - o[0], ay = a[1] - o[1], bx = b[0] - o[0], by = b[1] - o[1], det = ax * by - bx * ay;
  const row = (px, py) => [px / wide, py / wide, (-(px * o[0] + py * o[1]) - lo) / wide];
  return { u: row(by / det, -bx / det), v: row(-ay / det, ax / det) };
}

// ---------- smooth between the grid's points: a curve through them that never goes past them (Fritsch and Carlson)
function curve(nodes, n) {
  const lo = nodes[0], wide = nodes.at(-1) - lo, m = nodes.length, d = nodes.slice(1).map((x, i) => x - nodes[i]);
  const at = Array.from({ length: n }, (_, k) => {
    const x = lo + (k / (n - 1)) * wide;
    let i = 0;
    while (i < m - 2 && x > nodes[i + 1]) i++;
    const t = clamp(0, 1, (x - nodes[i]) / d[i]), t2 = t * t, t3 = t2 * t;
    return [i, 2 * t3 - 3 * t2 + 1, (t3 - 2 * t2 + t) * d[i], 3 * t2 - 2 * t3, (t3 - t2) * d[i]];
  });
  const s = new Float64Array(m), g = new Float64Array(m);
  /** read(i) the value at a node; write(k, value) the n values along the curve. */
  return (read, write) => {
    for (let i = 0; i < m - 1; i++) s[i] = (read(i + 1) - read(i)) / d[i];
    g[0] = s[0]; g[m - 1] = s[m - 2];
    for (let i = 1; i < m - 1; i++) {
      const a = s[i - 1], b = s[i], w1 = 2 * d[i] + d[i - 1], w2 = d[i] + 2 * d[i - 1];
      g[i] = a * b <= 0 ? 0 : (w1 + w2) / (w1 / a + w2 / b);
    }
    for (let k = 0; k < n; k++) { const [i, h0, h1, h2, h3] = at[k]; write(k, h0 * read(i) + h1 * g[i] + h2 * read(i + 1) + h3 * g[i + 1]); }
  };
}

/** Values of a day at the points the forecast does not have: from the known ones, the nearest counting most. */
function fillGaps(hours, nodes, missing) {
  const m = nodes.length, have = missing.flatMap((x, p) => (x ? [] : [p])), xy = (p) => [nodes[p % m], nodes[Math.floor(p / m)]];
  missing.forEach((x, p) => {
    if (!x) return;
    const [i, j] = xy(p), w = have.map((q) => { const [a, b] = xy(q); return 1 / ((a - i) ** 2 + (b - j) ** 2) ** 2; }), all = w.reduce((s, v) => s + v, 0);
    for (const h of hours) for (const k of ['cold', 'wet']) h[k][p] = have.reduce((s, q, n) => s + h[k][q] * w[n], 0) / all;
  });
}

/**
 * A day of the grid made ready: { hours, share, ratio, ... } for fallOver, or null when the forecast does not know enough of
 * it (then the layer is drawn by height). o: { grid, geo, summit, base, top, bot, tz, date, at: [x, y] the summit, lo, hi }.
 * A point with an unknown hour that day is left out and filled from its neighbours; more than a third unknown is too few.
 * The ratio makes the whole day at the summit the same as the forecast's own number there (the Forecast tab's): one factor
 * for the whole map and day, at most MOST either way.
 */
export function fallDay(o) {
  const { grid, summit, base, top, bot, lo, hi } = o, idx = hoursOf(summit, o.date), time = summit.hourly.time;
  if (!idx.length) return null;
  const shift = Math.round((zonedMs(time[0], o.tz) - grid.t0) / 3600e3), many = grid.nodes.length ** 2;
  const list = [...idx, ...(idx.at(-1) + 1 < time.length ? [idx.at(-1) + 1] : [])];   // the hour after the day, for the moment just before it
  const missing = Array.from({ length: many }, () => false);
  const hours = list.map((i, n) => {
    const read = (rows) => Float64Array.from({ length: many }, (_, p) => { const v = cellOf(rows[i + shift], p); if (v == null && n < idx.length) missing[p] = true; return v ?? NaN; });
    return { i, cold: read(grid.cold), wet: read(grid.wet) };
  });
  if (missing.filter(Boolean).length * 3 > many) return null;
  if (hours.length > idx.length && hours.at(-1).cold.some((v, p) => !missing[p] && Number.isNaN(v))) hours.pop();
  fillGaps(hours, grid.nodes, missing);
  const level = (k) => lo + ((hi - lo) * (k + 0.5)) / LEVELS;
  for (const h of hours) {
    if (!h.cold.some((v) => v > 0) && !h.wet.some((v) => v > 0)) { h.share = Array(LEVELS).fill(1); continue; }   // dry: no height to tell apart
    h.share = Array.from({ length: LEVELS }, (_, k) => snowShareAt(level(k), summit, base, h.i, top, bot));
    if (h.share.includes(null)) return null;
  }
  // heights where every hour's share is that of the height below need no working out of their own
  const same = Array.from({ length: LEVELS }, (_, k) => k > 0 && hours.every((h) => h.share[k] === h.share[k - 1]));
  const day = { hours, same, ratio: 1, lo, hi, place: gridPlace(grid, o.geo), run: curve(grid.nodes, PLACES), m: grid.nodes.length, last: idx.at(-1) };
  let said = 0;
  for (const i of idx) said += summit.hourly.snowfall[i] + summit.hourly.rain[i];
  const drawn = amountAt(fallOver(day, { upTo: Infinity }), ...o.at, top), sum = drawn.snow + drawn.rain;
  if (Number.isFinite(said) && sum > 0.05) day.ratio = clamp(1 / MOST, MOST, said / sum);
  return day;
}

/**
 * What falls over part of the day: { data, lo, hi, place }, data holding snow (cm) and rain (mm) at PLACES x PLACES spots and
 * LEVELS heights, in the order of a 3D picture. part: { upTo } everything up to that place in the hourly list (9.5 is half
 * past the hour with index 9), or { at } the hour's amount at that moment, evenly between two hours. `out` is used again.
 */
export function fallOver(day, part, out = new Float32Array(PLACES * PLACES * LEVELS * 2)) {
  const { m, run } = day, N = PLACES, sum = new Float64Array(m * m), rows = new Float64Array(m * N), slab = N * N * 2;
  const k = part.at == null ? 0 : part.at - Math.floor(part.at + 1e-6);
  const weight = (i) => (part.at == null ? (i > day.last ? 0 : clamp(0, 1, part.upTo - i)) : i === Math.floor(part.at + 1e-6) ? 1 - Math.max(0, k) : i === Math.floor(part.at + 1e-6) + 1 ? Math.max(0, k) : 0);
  const used = day.hours.map((h) => [h, weight(h.i) * day.ratio]).filter(([, w]) => w > 0);
  for (let z = 0; z < LEVELS; z++) {
    const from = z * slab;
    if (day.same[z]) { out.copyWithin(from, from - slab, from); continue; }
    for (const [c, key] of [[0, 'cold'], [1, 'wet']]) {
      sum.fill(0);
      for (const [h, w] of used) {
        const f = w * (c ? 1 - h.share[z] : h.share[z]), a = h[key];
        if (f > 0) for (let p = 0; p < sum.length; p++) sum[p] += a[p] * f;
      }
      for (let j = 0; j < m; j++) run((i) => sum[j * m + i], (x, v) => { rows[j * N + x] = v; });
      for (let x = 0; x < N; x++) run((j) => rows[j * N + x], (y, v) => { out[from + (y * N + x) * 2 + c] = v; });
    }
  }
  return { data: out, lo: day.lo, hi: day.hi, place: day.place };
}

/** The snow (cm) and rain (mm) of such a picture at a spot of the map (metres) and a height, read as the graphics chip does. */
export function amountAt(f, x, y, z) {
  const N = PLACES, to = ([a, b, c]) => clamp(0, N - 1.000001, (a * x + b * y + c) * (N - 1));
  const u = to(f.place.u), v = to(f.place.v), w = clamp(0, LEVELS - 1.000001, ((z - f.lo) / (f.hi - f.lo)) * LEVELS - 0.5);
  const i = Math.floor(u), j = Math.floor(v), k = Math.floor(w), out = [0, 0];
  for (let c = 0; c < 2; c++) for (let q = 0; q < 8; q++) {
    const a = q & 1, b = (q >> 1) & 1, d = q >> 2;
    out[c] += (a ? u - i : 1 - u + i) * (b ? v - j : 1 - v + j) * (d ? w - k : 1 - w + k) * f.data[(((k + d) * N + j + b) * N + i + a) * 2 + c];
  }
  return { snow: out[0], rain: out[1] };
}

/** The lowest and highest snow and rain over spots [[x, y, z]]: { snow: [lowest, highest], rain: [..] }. */
export function fallRange(amounts) {
  const r = { snow: [Infinity, 0], rain: [Infinity, 0] };
  for (const a of amounts) for (const k of ['snow', 'rain']) { r[k][0] = Math.min(r[k][0], a[k]); r[k][1] = Math.max(r[k][1], a[k]); }
  return r;
}
