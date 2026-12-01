// Weather radar for the mountain weather screen: the pure parts, shared by the app and the server (worker/radar.js).
// Source: the US National Weather Service's MRMS radar mosaic (opengeo.ncep.noaa.gov, public domain): base reflectivity
// (how hard it is falling) and precipitation type (snow or rain), 1 km cells, a new picture about every 2 minutes.
// Only the lower 48 states are covered. See docs/RADAR.md.
import NEXRAD from './nexrad.json';

export const HALF_KM = 130;      // the picture reaches this far from the mountain in every direction
export const SIZE = 260;         // pixels across: one per kilometre, the radar's own detail
export const FRAMES = 7;         // now and every 10 minutes back to an hour ago
export const STEP_MIN = 10;
export const MIN_DBZ = 5;        // weaker echoes are mostly noise
const R_EARTH = 6378137, D2R = Math.PI / 180;

/** Is the place inside the area the radar mosaic covers (the lower 48 states)? */
export const inMosaic = (lat, lon) => lat > 24.5 && lat < 49.5 && lon > -125 && lon < -66.5;
const isUS = (place) => !place.region || /USA$/.test(place.region);

const mercX = (lon) => R_EARTH * lon * D2R;
const mercY = (lat) => R_EARTH * Math.log(Math.tan(Math.PI / 4 + (lat * D2R) / 2));

/** The square picture's corners in Web Mercator metres: [west, south, east, north]. */
export function box(lat, lon) {
  const half = (HALF_KM * 1000) / Math.cos(lat * D2R), x = mercX(lon), y = mercY(lat);
  return [x - half, y - half, x + half, y + half].map(Math.round);
}

/** Where a point falls in the picture: [0..1 from the west edge, 0..1 from the north edge]. */
export function project(lat, lon, bx) {
  return [(mercX(lon) - bx[0]) / (bx[2] - bx[0]), (bx[3] - mercY(lat)) / (bx[3] - bx[1])];
}

const km = (aLat, aLon, bLat, bLon) => {
  const x = Math.sin(((bLat - aLat) * D2R) / 2) ** 2 + Math.cos(aLat * D2R) * Math.cos(bLat * D2R) * Math.sin(((bLon - aLon) * D2R) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(x));
};

/**
 * How well radar sees a mountain. A radar beam leaves at half a degree above level and the earth curves away under it,
 * so far from a radar the beam passes high over the ground and misses shallow winter snow clouds. This works out the
 * height of the lowest beam from each radar above the mountain's base and takes the best one. It does not know about
 * ridges that block a beam, so it is an estimate that errs towards "sees well".
 * Returns {tier: 'good' | 'limited' | 'poor' | 'none', site, km, above (m, beam over the base)}.
 */
export const GOOD_M = 1500, LIMITED_M = 3000;
export function coverage(place) {
  if (!place || !isUS(place) || !inMosaic(place.lat, place.lon)) return { tier: 'none' };
  let best = null;
  for (const [site, lat, lon, elev] of NEXRAD) {
    const d = km(place.lat, place.lon, lat, lon) * 1000;
    const beam = elev + 30 + d * Math.sin(0.5 * D2R) + (d * d) / (2 * (4 / 3) * 6371000);
    if (!best || beam < best.beam) best = { site, km: Math.round(d / 1000), beam };
  }
  const above = Math.round(best.beam - (place.base ?? 0));
  return { tier: above < GOOD_M ? 'good' : above < LIMITED_M ? 'limited' : 'poor', site: best.site, km: best.km, above };
}

/**
 * The times of the pictures to show, newest last: the last full 10-minute marks up to the newest picture the service
 * has (it answers a time with its nearest picture). Marks, not "newest minus 10, 20...", so everyone looking at a
 * mountain asks for the same pictures and they are fetched from the weather service once.
 */
export function frameTimes(latestIso, n = FRAMES, stepMin = STEP_MIN) {
  const t = Date.parse(latestIso), step = stepMin * 60e3;
  if (!Number.isFinite(t)) return [];
  const last = Math.floor(t / step) * step;
  return Array.from({ length: n }, (_, k) => new Date(last - (n - 1 - k) * step).toISOString().replace(/\.\d+Z$/, 'Z'));
}

// The service's reflectivity colours, one per dBZ from -27 to 72 (read off its own colour key).
const PAL_HEX = '8e837c90867392896a948c619590589995589e9b61a4a26baaa875b0af7fb5b588bcbc92c2c39cc9caa6cfd1afcfd1b4c8cbb4c1c5b4babfb4b4b9b4adb3b4a8aeb5a2a9b59da3b5979eb58f98b48590b17c89af7281ac687aaa6074a75a6fa6536aa44d66a24660a04666a44b76ae5186b75695c15ca5cb5db1cb5bbac258c2b956cab053d2a74cd6943ed67730d65b22d63f15d6230ece140dbf130daf120ca0110b90100b840f0a7b0d0a730c0a6b0b09620a226b0853860784a005b5bb03e7d501fdde05f9d40ef5cb17f0c120ecb82aecb329f1b321f5b217f9b20efdb105f60202e30505d10809be0b0cac0f10a40e0fa70c0caa0809ad0505b00202fdf1fff7d5fef1bafeeb9efde682fde674fcec75fdf175fef775fefc75ffa400f89300ef8300e77200df6200d6';
const PAL = Array.from({ length: PAL_HEX.length / 6 }, (_, i) => [0, 2, 4].map((o) => parseInt(PAL_HEX.slice(i * 6 + o, i * 6 + o + 2), 16)));
const dbzMemo = new Map();
/** Radar strength (dBZ) of one pixel of the reflectivity picture, from its colour. */
export function dbzOf(r, g, b) {
  const key = (r << 16) | (g << 8) | b;
  let v = dbzMemo.get(key);
  if (v === undefined) {
    let bd = Infinity;
    for (let i = 0; i < PAL.length; i++) { const p = PAL[i], d = (p[0] - r) ** 2 + (p[1] - g) ** 2 + (p[2] - b) ** 2; if (d < bd) { bd = d; v = i - 27; } }
    dbzMemo.set(key, v);
  }
  return v;
}
/** Snow or rain, from one pixel of the precipitation-type picture: the service draws snow light grey. */
export const isSnowColour = (r, g, b) => Math.abs(r - 200) < 24 && Math.abs(g - 200) < 24 && Math.abs(b - 200) < 24;

/**
 * Two pictures (RGBA bytes, n x n) into one grid: strength per cell (0 = nothing) and whether it is snow.
 * Where the type picture is empty the cell is snow when it is freezing at the mountain (`cold`).
 */
export function toGrid(ref, type, n, cold) {
  const dbz = new Int8Array(n * n), snow = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const o = i * 4;
    if (ref[o + 3] < 128) continue;
    const v = dbzOf(ref[o], ref[o + 1], ref[o + 2]);
    if (v < MIN_DBZ) continue;
    dbz[i] = v;
    snow[i] = type && type[o + 3] >= 128 ? +isSnowColour(type[o], type[o + 1], type[o + 2]) : +!!cold;
  }
  return { dbz, snow, n };
}

/** The colour a cell is drawn in: snow in blues to white, rain in green through yellow to red. [r, g, b, alpha 0-255] */
export function cellColour(dbz, snow) {
  const k = Math.max(0, Math.min(1, (dbz - MIN_DBZ) / (snow ? 28 : 45)));
  const mix = (a, b, f) => a.map((x, i) => Math.round(x + (b[i] - x) * f));
  const ramp = snow ? [[96, 150, 255], [70, 200, 255], [190, 235, 255], [255, 255, 255]] : [[40, 190, 120], [70, 220, 70], [245, 215, 60], [240, 80, 50]];
  const f = k * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(f));
  return [...mix(ramp[i], ramp[i + 1], f - i), Math.round(150 + 90 * k)];
}

const DIRS = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
/**
 * What the picture says in words. {over: 'snow' | 'rain' | null (within 4 km of the mountain),
 * nearKm, dir, kind: the nearest precipitation outside that, within `reach` km}.
 */
export function describe(grid, reach = 100) {
  const { dbz, snow, n } = grid, c = (n - 1) / 2, perPx = (2 * HALF_KM) / n;
  // a lone speck is not weather: a cell counts only with a few more around it
  const solid = (x0, y0) => {
    let mass = 0;
    for (let y = Math.max(0, y0 - 3); y <= Math.min(n - 1, y0 + 3); y++) for (let x = Math.max(0, x0 - 3); x <= Math.min(n - 1, x0 + 3); x++) if (dbz[y * n + x]) mass++;
    return mass >= 8;
  };
  let overSnow = 0, overRain = 0, near = null;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
    const i = y * n + x;
    if (!dbz[i]) continue;
    const dx = (x - c) * perPx, dy = (c - y) * perPx, d = Math.hypot(dx, dy);
    if (d <= 4) { if (snow[i]) overSnow++; else overRain++; continue; }
    if (d <= reach && (!near || d < near.d) && solid(x, y)) near = { d, dx, dy, snow: snow[i] };
  }
  const out = { over: overSnow + overRain >= 3 ? (overSnow >= overRain ? 'snow' : 'rain') : null, nearKm: null, dir: null, kind: null };
  if (near) {
    out.nearKm = Math.round(near.d);
    out.dir = DIRS[Math.round(((Math.atan2(near.dx, near.dy) / D2R + 360) % 360) / 45) % 8];
    out.kind = near.snow ? 'snow' : 'rain';
  }
  return out;
}

/** Is it coming or going? Compares the nearest precipitation now with the oldest picture. */
export function trend(now, before) {
  if (!now || !before || now.over || now.nearKm == null || before.nearKm == null) return null;
  const d = now.nearKm - before.nearKm;
  return d <= -10 ? 'closer' : d >= 10 ? 'away' : null;
}
