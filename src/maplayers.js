// Weather and ground layers on the 3D map (issue #1013): the numbers behind the colours, no screen and no graphics code,
// so all of it can be unit tested (tests/maplayers.test.js). The map paints with them (SkiMap.setLayer), the buttons and
// the panel are in src/layersui.js. How each layer is worked out, and what it cannot know: docs/MAP_LAYERS.md.
//
// `w` is one site of the weather answer (summit or base): `w.hourly.time[]`, `temperature_2m[]`, `snowfall[]` (cm),
// `rain[]` (mm), `wind_speed_10m[]` (m/s). Unknown hours are null and stay unknown.

import { outlookRainAt, outlookSnowAt } from './forecast/outlook.js';

/** Every layer: `time` is what the panel lets you choose ('day' a whole day, 'hour' an hour of a day, null nothing). */
export const LAYERS = [
  { id: 'snow', time: 'day', free: 'today' },
  { id: 'freeze', time: 'hour', free: 'today' },
  { id: 'temp', time: 'hour', free: 'today' },
  { id: 'wind', time: 'hour', free: 'today' },
  { id: 'steep', time: null, free: null },
  { id: 'sun', time: 'hour', free: null },
];
/** Colour strip for the snow and rain of one outlook day (days 8 to 15): the middle of the models' range at each height. */
export function outlookRamp(day, top, bot, lo, hi, n = 256) {
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const z = lo + ((hi - lo) * (i + 0.5)) / n, s = outlookSnowAt(day, z, top, bot), r = outlookRainAt(day, z, top, bot);
    if (!s || !r) return null;
    precipColour({ snow: (s[0] + s[1]) / 2, rain: (r[0] + r[1]) / 2 }).forEach((v, c) => { out[i * 4 + c] = c === 3 ? v * 255 : v; });
  }
  return out;
}

export const layerOf = (id) => LAYERS.find((l) => l.id === id) || null;

/** May this layer be shown for this day (0 = today) without a pass? */
export const layerOpen = (id, day, pass) => !!pass || (layerOf(id)?.free === 'today' && day === 0);

const LAPSE = 0.0065;       // °C a metre: beyond the forecast's two heights, and where they are too close together
const WET_C = 1;            // around this air temperature falling snow turns to rain
const MIX_M = 150;          // metres of height over which it changes, on either side
const known = (x) => x != null && Number.isFinite(x);
const clamp01 = (x) => Math.min(1, Math.max(0, x));
export const smooth = (a, b, x) => { const t = clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const lerp = (a, b, k) => a + (b - a) * k;

/**
 * A site of the forecast with `current.time` moved on to the hour it is now at the mountain, so a forecast loaded hours ago
 * (or saved yesterday) still starts at the present. Whole UTC hours, as the server labels them. Never moved back: a source
 * can start later than now.
 */
export function siteNow(w, tz, now = Date.now()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(Math.floor(now / 3600e3) * 3600e3).map((x) => [x.type, x.value]));
  const time = `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`;
  return time > (w.current?.time || '') ? { ...w, current: { ...w.current, time } } : w;
}

/**
 * The local dates the forecast covers, today first (today is the day of the current hour). Seven at most, as the server's own
 * days: in the week the clocks go forward its 168 hours reach one hour into an eighth.
 */
export function layerDays(w) {
  const today = w?.current?.time?.slice(0, 10) || w?.hourly?.time?.[0]?.slice(0, 10);
  return [...new Set((w?.hourly?.time || []).map((t) => t.slice(0, 10)))].slice(0, 7).filter((d) => d >= today);
}

/** The hours (indexes) of a date still ahead: today starts at the current hour. */
export function hoursOf(w, date) {
  const now = w?.current?.time?.slice(0, 13) || '';
  return (w?.hourly?.time || []).map((t, i) => (t.startsWith(date) && t.slice(0, 13) >= now ? i : -1)).filter((i) => i >= 0);
}

/** Only one of the two heights can be used: the other is unknown, or they are too close together. */
const oneHeight = (ts, tb, top, base) => !known(ts) || !known(tb) || top - base < 50;

/** Air temperature (°C) at a height from the two known heights; straight between them, 6.5 °C a kilometre beyond. */
export function tempAt(z, ts, tb, top, base) {
  if (!known(ts) && !known(tb)) return null;
  if (oneHeight(ts, tb, top, base)) { const t = known(ts) ? ts : tb, at = known(ts) ? top : base; return t - (z - at) * LAPSE; }
  if (z > top) return ts - (z - top) * LAPSE;
  if (z < base) return tb + (base - z) * LAPSE;
  return lerp(tb, ts, (z - base) / (top - base));
}

/**
 * One hour's snow (cm) and rain (mm) at a height, or null when the hour is unknown at either end. The summit's and the
 * base's own numbers are kept exactly; between them the amount changes evenly with height, and where one end has snow and
 * the other rain the change is put where the air is about 1 °C. Above the summit and below the base the end's numbers hold.
 */
export function precipAt(z, s, b, top, base) {
  if (![s.snow, s.rain, b.snow, b.rain].every(known)) return null;
  const k = clamp01((z - base) / Math.max(1, top - base));
  const totS = s.snow + s.rain, totB = b.snow + b.rain, tot = lerp(totB, totS, k);
  if (tot <= 0) return { snow: 0, rain: 0 };
  const fs = totS > 0 ? s.snow / totS : null, fb = totB > 0 ? b.snow / totB : null;
  const f = shareBetween(z, fs ?? fb, fb ?? fs, s, b, top, base);
  return { snow: tot * f, rain: tot * (1 - f) };
}

/** How much of what falls is snow (0 to 1) at a height between a summit where it is fs and a base where it is fb. */
function shareBetween(z, fs, fb, s, b, top, base) {
  if (fs - fb > 0.2 && known(s.t) && known(b.t) && b.t - s.t > 0.5) {
    const mid = base + ((b.t - WET_C) / (b.t - s.t)) * (top - base);
    const span = Math.min(MIX_M, (top - base) / 2), m = Math.min(top - span, Math.max(base + span, mid));
    return lerp(fb, fs, smooth(m - span, m + span, z));
  }
  return lerp(fb, fs, clamp01((z - base) / Math.max(1, top - base)));
}

/**
 * The same share for a place where something falls although the summit or the base may be dry in that hour (src/fallmap.js):
 * a dry end goes by its air temperature. null when neither amounts nor temperature are known there.
 */
export function snowShareAt(z, summit, base, i, top, bot) {
  const ends = [hourAt(summit, i), hourAt(base, i)].map((h) => {
    const all = known(h.snow) && known(h.rain) ? h.snow + h.rain : 0;
    return { ...h, f: all > 0 ? h.snow / all : known(h.t) ? smooth(WET_C + 1, WET_C - 1, h.t) : null };
  });
  const [s, b] = ends;
  return s.f == null || b.f == null ? null : shareBetween(z, s.f, b.f, s, b, top, bot);
}

const hourAt = (w, i) => ({ t: w.hourly.temperature_2m?.[i], snow: w.hourly.snowfall?.[i], rain: w.hourly.rain?.[i] });

/**
 * Snow (cm) and rain (mm) over a day's remaining hours at a height, up to the moment `upTo` (a place in the hourly list,
 * 9.5 is half past the hour with index 9); null when any hour it needs is unknown.
 */
export function dayPrecipAt(z, summit, base, date, top, bot, upTo = Infinity) {
  const idx = hoursOf(summit, date);
  if (!idx.length) return null;
  let snow = 0, rain = 0;
  for (const i of idx) {
    const part = clamp01(upTo - i);
    if (!part) break;
    const p = precipAt(z, hourAt(summit, i), hourAt(base, i), top, bot);
    if (!p) return null;
    snow += p.snow * part; rain += p.rain * part;
  }
  return { snow, rain };
}

/**
 * One site at a moment between two forecast hours, as a site with that single hour (index 0): `x` is a place in the hourly
 * list, 9.5 is halfway from hour 9 to hour 10. The forecast is hourly; what lies between is filled in evenly, and stays
 * unknown when either hour is.
 */
export function siteAt(w, x) {
  const i = Math.floor(x + 1e-6), k = Math.max(0, x - i) < 1e-3 ? 0 : x - i;
  const at = (a) => { const p = a?.[i], q = k ? a?.[i + 1] : p; return known(p) && known(q) ? lerp(p, q, k) : null; };
  return { hourly: Object.fromEntries(['temperature_2m', 'snowfall', 'rain', 'wind_speed_10m'].map((f) => [f, [at(w.hourly[f])]])) };
}

export const DRY_HOUR = 0.05, DRY_DAY = 0.1;   // cm of snow and mm of rain together: less than this in an hour, or in a day, is shown as dry

/** What falls at a height in the hour with index i: { snow, rain }, null when unknown. */
export const hourPrecipAt = (z, summit, base, i, top, bot) => precipAt(z, hourAt(summit, i), hourAt(base, i), top, bot);

/** Wind (m/s) at a height for an hour: straight between the two heights, the end's own number beyond them. */
export function windAt(z, summit, base, i, top, bot) {
  const s = summit.hourly.wind_speed_10m?.[i], b = base.hourly.wind_speed_10m?.[i];
  if (!known(s) || !known(b)) return null;
  return lerp(b, s, clamp01((z - bot) / Math.max(1, top - bot)));
}

/**
 * The freezing level (m above the sea) for an hour: the one height where tempAt is 0 °C, so it always agrees with the
 * temperature layer (the forecast's own freezing_level_height is the US service's snow level, which is lower). null when the
 * temperature is unknown, and when the valley is below freezing under a summit above it: then there is more than one.
 */
export function freezingAt(summit, base, i, top, bot) {
  const ts = summit.hourly.temperature_2m?.[i], tb = base.hourly.temperature_2m?.[i];
  if (!known(ts) && !known(tb)) return null;
  if (oneHeight(ts, tb, top, bot)) return known(ts) ? top + ts / LAPSE : bot + tb / LAPSE;
  if (ts > 0) return tb > 0 ? top + ts / LAPSE : null;
  return tb > 0 ? lerp(bot, top, tb / (tb - ts)) : bot + tb / LAPSE;
}

// ---------- colours: [value, red, green, blue, strength 0..1]. None is a trail colour on its own meaning: runs keep
// their own lines on top.
// Snow is cold colours, rain warm ones, and a mix of the two pink, as on radar pictures: straight from blue to orange would
// pass through the grey that means dry. Many steps, so that places a few inches apart in one storm can be told apart.
const SNOW = [[212, 235, 253, 0.8], [180, 222, 250, 0.84], [146, 208, 248, 0.86], [84, 178, 242, 0.87], [44, 150, 234, 0.88], [14, 100, 216, 0.89], [36, 78, 206, 0.9], [70, 54, 198, 0.9], [128, 28, 160, 0.91], [98, 14, 112, 0.92], [56, 8, 72, 0.93]];
const RAIN = [[255, 248, 208, 0.8], [255, 238, 160, 0.83], [255, 220, 104, 0.85], [252, 190, 66, 0.87], [246, 152, 46, 0.88], [234, 110, 38, 0.89], [212, 64, 38, 0.9], [168, 28, 42, 0.91], [104, 14, 36, 0.92]];
const MIX = [[249, 212, 234, 0.8], [246, 192, 225, 0.83], [242, 174, 217, 0.85], [237, 156, 208, 0.87], [228, 128, 194, 0.88], [214, 100, 178, 0.89], [194, 74, 158, 0.9], [164, 50, 134, 0.91], [120, 28, 98, 0.92]];
const steps = (values, colours) => values.map((v, i) => [v, ...colours[i]]);
export const SCALES = {
  snow: steps([0, 1.27, 2.54, 5.08, 10.16, 15.24, 20.32, 30.48, 45.72, 60.96, 91.44], SNOW),   // cm in a day: 0.5, 1, 2, 4, 6, 8, 12, 18, 24 and 36 in
  rain: steps([0, 1.27, 3.05, 6.35, 12.7, 20.32, 30.48, 45.72, 76.2], RAIN),                     // mm in a day: 0.05, 0.12, 0.25, 0.5, 0.8, 1.2, 1.8 and 3 in
  snowHour: steps([0, 0.25, 0.51, 1.02, 1.52, 2.03, 2.54, 3.81, 5.08, 7.62, 12.7], SNOW),        // cm in an hour: 0.1, 0.2, 0.4, 0.6, 0.8, 1, 1.5, 2, 3 and 5 in
  rainHour: steps([0, 0.25, 0.64, 1.27, 2.54, 5.08, 7.62, 12.7, 25.4], RAIN),                    // mm in an hour: 0.01, 0.025, 0.05, 0.1, 0.2, 0.3, 0.5 and 1 in
  temp: [[-25, 92, 60, 170, 0.88], [-15, 48, 96, 214, 0.86], [-7, 88, 176, 236, 0.84], [-1, 206, 232, 246, 0.8], [1, 252, 232, 170, 0.8], [6, 246, 160, 70, 0.86], [14, 214, 60, 48, 0.88]],
  wind: [[0, 206, 226, 226, 0.6], [5, 130, 206, 196, 0.8], [11, 244, 214, 96, 0.86], [18, 240, 130, 50, 0.88], [28, 190, 30, 70, 0.9]],
  steep: [[0, 84, 178, 112, 0.66], [10, 122, 200, 92, 0.7], [15, 180, 216, 80, 0.74], [20, 242, 228, 84, 0.78], [25, 252, 190, 60, 0.82], [30, 246, 140, 46, 0.84], [35, 230, 80, 44, 0.86], [40, 196, 34, 74, 0.88], [45, 110, 24, 120, 0.9]],
};
const mixDay = SCALES.rain.map(([v], i) => [v, ...MIX[i]]), mixHour = SCALES.rainHour.map(([v], i) => [v, ...MIX[i]]);
export const DRY = [152, 156, 162, 0.6], MIXED = [...MIX[4]];
const COLD = [96, 168, 238, 0.8], WARM = [244, 150, 66, 0.84];
const NONE = [0, 0, 0, 0];

/** A scale's colour at a value: [r, g, b, strength]. */
export function scaleAt(stops, v) {
  if (v <= stops[0][0]) return stops[0].slice(1);
  for (let i = 1; i < stops.length; i++) if (v <= stops[i][0]) {
    const k = (v - stops[i - 1][0]) / (stops[i][0] - stops[i - 1][0]);
    return [1, 2, 3, 4].map((c) => lerp(stops[i - 1][c], stops[i][c], k));
  }
  return stops.at(-1).slice(1);
}

/**
 * The colour of an amount of snow (cm) and rain (mm), of a day or (hourly) of an hour: which of the two, and how much. Pink
 * only where they are about even; towards all snow or all rain it fades out over the whole way, so no edge is drawn.
 * FALL_GLSL in src/map.js does the same on the graphics chip: change both.
 */
export function precipColour({ snow, rain }, hourly = false) {
  const all = snow + rain, dry = hourly ? DRY_HOUR : DRY_DAY;
  if (all < dry) return DRY;
  const f = snow / all, mix = scaleAt(hourly ? mixHour : mixDay, all);
  const pure = f >= 0.5 ? scaleAt(hourly ? SCALES.snowHour : SCALES.snow, snow) : scaleAt(hourly ? SCALES.rainHour : SCALES.rain, rain);
  const k = smooth(0.5, 1, Math.max(f, 1 - f)), on = smooth(dry, 2 * dry, all);
  return mix.map((c, i) => lerp(DRY[i], lerp(c, pure[i], k), on));
}

/**
 * The scales as a small picture for the graphics chip: rows of snow, rain and mixed, `n` amounts wide, each amount at
 * log2(1 + amount / knee) / span across (small amounts need the most room). { data, n, knee, span, dry, dryColour }
 */
export function fallStrip(hourly, n = 256) {
  const rows = hourly ? [SCALES.snowHour, SCALES.rainHour, mixHour] : [SCALES.snow, SCALES.rain, mixDay];
  const knee = hourly ? 0.5 : 2, span = Math.log2(1 + Math.max(...rows.map((r) => r.at(-1)[0])) / knee), data = new Uint8Array(n * 3 * 4);
  rows.forEach((stops, r) => {
    for (let i = 0; i < n; i++) scaleAt(stops, knee * (2 ** ((i / (n - 1)) * span) - 1)).forEach((v, c) => { data[(r * n + i) * 4 + c] = c === 3 ? v * 255 : v; });
  });
  return { data, n, knee, span, dry: hourly ? DRY_HOUR : DRY_DAY, dryColour: DRY };
}

/**
 * The colour of one height for a layer. o: { summit, base, top, bot, date, hour } (hour: index into the hourly lists).
 * Snow and rain are the day's sum up to o.upTo, or with o.hourly what falls in that hour.
 * null when the forecast does not know it.
 */
export function colourAt(id, z, o) {
  const { summit, base, top, bot, date, hour, upTo } = o;
  if (id === 'snow') {
    const p = o.hourly ? hourPrecipAt(z, summit, base, hour, top, bot) : dayPrecipAt(z, summit, base, date, top, bot, upTo);
    return p && precipColour(p, o.hourly);
  }
  if (id === 'wind') { const v = windAt(z, summit, base, hour, top, bot); return v == null ? null : scaleAt(SCALES.wind, v); }
  if (id === 'temp' || id === 'freeze') {
    const t = tempAt(z, summit.hourly.temperature_2m?.[hour], base.hourly.temperature_2m?.[hour], top, bot);
    if (t == null) return null;
    return id === 'temp' ? scaleAt(SCALES.temp, t) : t <= 0 ? COLD : WARM;
  }
  return NONE;
}

/** The colours of `n` heights from lo to hi as bytes (RGBA, A the strength), for the map's shader; null when unknown. */
export function rampFor(id, o, lo, hi, n = 256) {
  const out = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) {
    const c = colourAt(id, lo + ((hi - lo) * (i + 0.5)) / n, o);
    if (!c) return null;
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2]; out[i * 4 + 3] = c[3] * 255;
  }
  return out;
}

// ---------- the sun
/**
 * Where the sun is: { alt, az } in radians (az clockwise from north), for a moment and a place. The usual short formulas
 * (NOAA's solar calculator without refraction), good to about a quarter of a degree: plenty for sun and shade on slopes.
 */
export function sunAt(ms, lat, lon) {
  const R = Math.PI / 180, d = ms / 86400000 + 2440587.5 - 2451545;
  const g = (357.529 + 0.98560028 * d) * R, q = 280.459 + 0.98564736 * d;
  const L = (q + 1.915 * Math.sin(g) + 0.02 * Math.sin(2 * g)) * R, e = (23.439 - 0.00000036 * d) * R;
  const ra = Math.atan2(Math.cos(e) * Math.sin(L), Math.cos(L)), dec = Math.asin(Math.sin(e) * Math.sin(L));
  const H = ((18.697374558 + 24.06570982441908 * d) * 15 + lon) * R - ra, p = lat * R;
  const alt = Math.asin(Math.sin(p) * Math.sin(dec) + Math.cos(p) * Math.cos(dec) * Math.cos(H));
  const az = Math.atan2(-Math.sin(H), Math.tan(dec) * Math.cos(p) - Math.sin(p) * Math.cos(H));
  return { alt, az: (az + 2 * Math.PI) % (2 * Math.PI) };
}

/** The moment of a mountain's local "YYYY-MM-DDTHH:MM" in its own time zone. */
export function zonedMs(local, tz) {
  const guess = Date.parse(`${local.slice(0, 16)}:00Z`);
  const shown = (ms) => {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit' }).formatToParts(ms).map((x) => [x.type, x.value]));
    return Date.parse(`${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}:00Z`);
  };
  const first = guess - (shown(guess) - guess);
  return first - (shown(first) - guess);
}

/** The ground's height at n x n points of the map, for shadowMap: read once, used for every hour. */
export function heightGrid(height, W, H, n = 160) {
  const h = new Float32Array(n * n);
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) h[j * n + i] = height(((i + 0.5) / n) * W, ((j + 0.5) / n) * H);
  return h;
}

/**
 * Which points of a map lie in the shadow of higher ground: n x n bytes (255 = sun can reach it), rows from south to north.
 * height: height(x, y) in metres, or the heights already read (heightGrid); the map is W x H metres; the sun at { alt, az }. Everything is in shade with the sun down.
 */
export function shadowMap(height, W, H, sun, n = 160, reach = 6000) {
  const out = new Uint8Array(n * n);
  if (sun.alt <= 0) return out;
  const dx = Math.sin(sun.az), dy = Math.cos(sun.az), rise = Math.tan(sun.alt), step0 = Math.max(W, H) / n;
  const h = typeof height === 'function' ? heightGrid(height, W, H, n) : height;
  let max = -Infinity;
  for (const z of h) if (z > max) max = z;
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    const x = ((i + 0.5) / n) * W, y = ((j + 0.5) / n) * H, z = h[j * n + i] + 4;
    let lit = 255;
    if (higherGround((px, py) => h[Math.min(n - 1, Math.floor((py / H) * n)) * n + Math.min(n - 1, Math.floor((px / W) * n))], W, H, dx, dy, rise, x, y, z, max, step0, reach)) lit = 0;
    out[j * n + i] = lit;
  }
  return out;
}

/** Is there ground above the line from (x, y, z) towards the sun? dx, dy: the way to it; rise: metres up per metre. */
function higherGround(height, W, H, dx, dy, rise, x, y, z, max, step, reach) {
  for (let d = step * 1.5; d < reach; d += step) {
    const line = z + d * rise;
    if (line > max) return false;
    const px = x + dx * d, py = y + dy * d;
    if (px < 0 || py < 0 || px > W || py > H) return false;
    if (height(px, py) > line) return true;
  }
  return false;
}

/** The same test as shadowMap for one point on the ground at height z, from the full terrain (the run card's sun hours). */
export const shadedAt = (height, W, H, sun, x, y, z, max, step, reach = 6000) => sun.alt <= 0
  || higherGround(height, W, H, Math.sin(sun.az), Math.cos(sun.az), Math.tan(sun.alt), x, y, z + 4, max, step, reach);
