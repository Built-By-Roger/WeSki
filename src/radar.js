// Weather radar for the mountain weather screen: the pure parts, shared by the app and the server (worker/radar.js).
// Source: the US National Weather Service's MRMS radar mosaic (opengeo.ncep.noaa.gov, public domain): base reflectivity
// (how hard it is falling) and precipitation type (snow or rain), 1 km cells, a new picture about every 2 minutes.
// Since 2026-12-02 (#286) also Alaska (MRMS's Alaska mosaic), Canada (Environment and Climate Change Canada's radar
// mosaic and its HRDPS model), Japan (the Japan Meteorological Agency's radar nowcast and rain forecast) and the Alps
// (the German weather service's radar composite and its ICON-EU model): sourceOf() says which serves a mountain.
// See docs/RADAR.md.
import NEXRAD from './nexrad.json';
import SITES from './radarsites.json';
import VIEW from './radar_coverage.json';

export const HALF_KM = 130;      // the picture reaches this far from the mountain in every direction
export const SIZE = 260;         // pixels across: one per kilometre, the radar's own detail
export const FRAMES = 7;         // now and every 10 minutes back to an hour ago
export const STEP_MIN = 10;
export const MIN_DBZ = 5;        // weaker echoes are mostly noise
const R_EARTH = 6378137, D2R = Math.PI / 180;

/** Is the place inside the area the radar mosaic covers (the lower 48 states)? */
export const inMosaic = (lat, lon) => lat > 24.5 && lat < 49.5 && lon > -125 && lon < -66.5;
export const inAlaska = (lat, lon) => lat > 54 && lat < 72 && lon > -170 && lon < -129;
export const inCanada = (lat, lon) => lat > 41.6 && lat < 70 && lon > -141 && lon < -52;
export const inJapan = (lat, lon) => lat > 24 && lat < 46 && lon > 122 && lon < 146.5;
// This box also takes in Corsica, Slovenia, Croatia and Czechia; sourceOf's region test limits it to FR, CH, AT, IT and DE.
export const inEurope = (lat, lon) => lat > 42 && lat < 50 && lon > 4 && lon < 17.5;

/**
 * Mountains that Météo-France's radar nowcast (PIAF) can serve: France, and western Switzerland where no German radar
 * reaches (Valais, Vaud, Fribourg, the Bernese Oberland west of 8 E). They are 'fr': exactly as 'eu' (German radar
 * where it reaches, ICON-EU) until the server has a Météo-France key, then Météo-France's live radar picture and nowcast.
 */
export const meteoFrance = (reg, lat, lon) => /France$/.test(reg) || (/Switzerland/.test(reg) && lon < 8 && !dwdReaches(lat, lon));
const dwdReaches = (lat, lon) => SITES.eu.some(([, a, b]) => km(lat, lon, a, b) <= 140);

/**
 * Which radar serves a mountain: 'us' (lower 48), 'ak' (Alaska: live radar only), 'ca' (Canada), 'jp' (Japan), 'eu' (the
 * Alps and their neighbours), 'fr' (France and western Switzerland: see meteoFrance), or null (none). By its region where the index gives one (a Canadian mountain near the
 * border is Canada's).
 */
export function sourceOf(place) {
  if (!place || !Number.isFinite(place.lat) || !Number.isFinite(place.lon)) return null;
  const { lat, lon } = place, reg = place.region || '';
  if (/Canada$/.test(reg)) return inCanada(lat, lon) ? 'ca' : null;
  if (/Japan$/.test(reg)) return inJapan(lat, lon) ? 'jp' : null;
  if (/(France|Switzerland|Austria|Italy|Germany)$/.test(reg)) return !inEurope(lat, lon) ? null : meteoFrance(reg, lat, lon) ? 'fr' : 'eu';
  if (reg && !/USA$/.test(reg)) return null;
  return inMosaic(lat, lon) ? 'us' : inAlaska(lat, lon) ? 'ak' : !reg && inCanada(lat, lon) ? 'ca' : !reg && inJapan(lat, lon) ? 'jp' : !reg && inEurope(lat, lon) ? 'eu' : null;
}

/**
 * What each source offers: hours of forecast pictures (0: live radar only), minutes between live pictures, and the
 * radar sites that decide coverage. Canada's mosaic also takes in the US radars near the border. The Alps' live radar is
 * the German composite: only its radars count, and the composite stops about 150 km from each (`reach`, in km), so
 * mountains beyond get forecast pictures only.
 */
export const SOURCES = {
  us: { hours: 12, sites: NEXRAD },
  ak: { hours: 0, sites: SITES.ak },
  ca: { hours: 12, sites: [...SITES.ca, ...NEXRAD] },
  jp: { hours: 15, sites: SITES.jp },
  eu: { hours: 60, sites: SITES.eu, reach: 140 },
  fr: { hours: 60, sites: SITES.eu, reach: 140 },
};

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
 * so far from a radar the beam passes high over the ground and misses shallow winter snow clouds; ridges on the way can
 * block the lowest beams, so the radar sees the mountain only with a higher one. tools/radar_coverage.py works that out
 * from the ground along every path (src/radar_coverage.json: [radar, km, beam above the base, lowest clear tilt,
 * partly blocked]); a mountain not in that file falls back to distance and the earth's curve alone, which errs towards
 * "sees well".
 * The Alps' radar positions are approximate and no ridge check has been run there, so 'eu' never gets 'good'.
 * Returns {tier: 'good' | 'limited' | 'poor' | 'none', site, km, above (m, beam over the base), tilt, ridges (bool)}.
 */
export const GOOD_M = 1500, LIMITED_M = 3000;
const tierOf = (above) => (above < GOOD_M ? 'good' : above < LIMITED_M ? 'limited' : 'poor');
export function coverage(place, view = VIEW) {
  const src = sourceOf(place);
  if (!src) return { tier: 'none' };
  // US mountains: the ridge-aware table (tools/radar_coverage.py); elsewhere the smooth-earth estimate below
  const v = src === 'us' && place.id && view[place.id];
  if (v) return { tier: tierOf(v[2]), site: v[0], km: v[1], above: v[2], tilt: v[3], ridges: v[3] > 0.5 || !!v[4], src };
  let best = null;
  for (const [site, lat, lon, elev] of SOURCES[src].sites) {
    const d = km(place.lat, place.lon, lat, lon) * 1000;
    if (d > (SOURCES[src].reach ?? Infinity) * 1000) continue;
    const beam = elev + 30 + d * Math.sin(0.5 * D2R) + (d * d) / (2 * (4 / 3) * 6371000);
    if (!best || beam < best.beam) best = { site, km: Math.round(d / 1000), beam };
  }
  if (!best) return { tier: 'poor', site: null, km: null, above: null, tilt: 0.5, ridges: false, src };
  const above = Math.round(best.beam - (place.base ?? 0));
  const tier = tierOf(above);
  return { tier: (src === 'eu' || src === 'fr') && tier === 'good' ? 'limited' : tier, site: best.site, km: best.km, above, tilt: 0.5, ridges: false, src };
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
/** The colour the US live radar draws a strength in (the server draws Météo-France's pictures in it, read back with dbzOf). */
export const colourOfDbz = (dbz) => PAL[Math.max(0, Math.min(PAL.length - 1, Math.round(dbz) + 27))];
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
// The forecast pictures' colours (Iowa Environmental Mesonet's N0Q table): entry i is -32 + (i - 1) / 2 dBZ, 0 is "nothing".
const PAL_F = new Map();
// exported for the server's own forecast pictures (worker/radar_grids.js), drawn in the same colours
export const N0Q_HEX = '00000085718f85728f86738d87758b87768b887789897987897a878a7b858b7d848b7e848c7f828d81808d82808e837e8f847c8f857c90877b918879918979928b77938d759691539894579b975b9d9a60a09d64a3a068a5a36da8a671aaa976adac7ab0af7eb2b283b7b88cbabb90bdbe94bfc199c2c49dc4c7a2c7caa6cacdaaccd0afd2d4b4cfd2b4c9ccb4c6c9b4c3c7b4c0c4b4bdc1b4b9beb4b6bbb4b3b9b4b0b6b4adb3b4aab0b4a4abb4a0a8b49da5b49aa2b497a0b4949db4919ab4949bb59098b48c95b38892b2808cb07c89af7886ae7483ac7080ab6c7daa6779a96376a85f73a75b70a6576da44f67a24b64a14761a0435e9f415b9e4361a24568a6486faa4a76ae4d7db24f84b6518bbb5699c3599fc75ba6cb5eadcf60b4d462bbd865c2dc67c9e06ad0e46fd6e868d6d759d6b352d6a24bd69043d67e3cd66d35d65b11d51811d11710cd1710c81610c4160fbc150fb7140eb3140eaf130eab130da6120da2120d9e110c99110c95100c91100b880f0b840e0a800e0a7c0d0a770d09730c096f0c096b0b08660b08620a095e09327308467d085b88076f9207849d0698a806adb205c1bd05d6c704ead204ffe200ffd800ffd300ffce00ffc900ffc400ffc000ffbb00ffb600ffb100ffac00ffa700ffa200ff9900ff9400ff8f00ff8a00ff8500ff8000ff0000f80000f10000ea0000e30000d50000cd0000c60000bf0000b80000b10000aa0000a300009b00009400008d00007f0000780000710000fffffffff5ffffeaffffdfffffd4ffffc9ffffbeffffb3ffff9dffff92ffff75fffc6bfdf960faf656f7f34bf4f040f1ed36efea2bece720e9e10be3b200ffac00fca400f79b00f49300ef8800ea8300e87900e27200dd6900db05ecf005ebf005eaf005dde005dce005dbe005cdd005ccd004bdc004bcc004bbc004aeb004adb0049ea0049da0049ca0038e90038d90038c90037e80037d80036f70036e70036d70025f60025e60024f50024e50024d50023f40023e40023d40013030012f30012020011f20011e203a67b53a66b53a65b53a64b53a63b53a62b5';
{
  const hex = N0Q_HEX;
  for (let i = 1; i < hex.length / 6; i++) { const k = parseInt(hex.slice(i * 6, i * 6 + 6), 16); if (!PAL_F.has(k)) PAL_F.set(k, -32 + (i - 1) / 2); }
}
/** Radar strength (dBZ) of one pixel of a forecast picture; nothing (-99) for a colour that is not in its table. */
export const dbzOfForecast = (r, g, b) => PAL_F.get((r << 16) | (g << 8) | b) ?? -99;

/** Snow or rain, from one pixel of the precipitation-type picture: the service draws snow light grey. */
export const isSnowColour = (r, g, b) => Math.abs(r - 200) < 24 && Math.abs(g - 200) < 24 && Math.abs(b - 200) < 24;

/**
 * Two pictures (RGBA bytes, n x n) into one grid: strength per cell (0 = nothing) and whether it is snow.
 * Where the type picture is empty the cell is snow when it is freezing at the mountain (`cold`).
 * `strength` reads a pixel's colour: dbzOf for the live radar, dbzOfForecast for forecast pictures.
 */
export function toGrid(ref, type, n, cold, strength = dbzOf) {
  const dbz = new Int8Array(n * n), snow = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const o = i * 4;
    if (ref[o + 3] < 128) continue;
    const v = Math.round(strength(ref[o], ref[o + 1], ref[o + 2]));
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

// ---------- forecast pictures ("future radar"): the HRRR weather model's simulated radar, one picture an hour
export const FUTURE_HOURS = 12;
export const FUTURE_MAX_MIN = 1080;   // every hourly model run reaches 18 hours; pictures beyond are an older run's

export const FUTURE_STEP_MIN = 15;     // the model's pictures come every quarter of an hour

/**
 * The forecast pictures to show: one for every quarter of an hour of the next `hours`, as minutes into the model run
 * that started at `initIso`. [{ m: '0195', time: ISO }], fewer when the run is too old to reach that far.
 */
export function futureFrames(initIso, now = Date.now(), hours = FUTURE_HOURS) {
  const init = Date.parse(initIso), out = [], step = FUTURE_STEP_MIN * 60e3;
  if (!Number.isFinite(init)) return out;
  const first = Math.ceil((now + 5 * 60e3) / step) * step;
  for (let k = 0; k < (hours * 60) / FUTURE_STEP_MIN; k++) {
    const t = first + k * step, m = Math.round((t - init) / 60e3);
    if (m < 0 || m > FUTURE_MAX_MIN || m % FUTURE_STEP_MIN) continue;
    out.push({ m: String(m).padStart(4, '0'), time: new Date(t).toISOString().replace(/\.\d+Z$/, 'Z') });
  }
  return out;
}

/**
 * What the forecast pictures say about the mountain itself (`dry`: pictures in an hour, or 'hour' to go by their times). `frames`: [{ time, say (describe()) }] in time order;
 * `overNow`: 'snow' | 'rain' | null from the live radar (or null where there is none).
 * { kind: 'starts' | 'stops' | 'stays' | 'none', what: 'snow' | 'rain', time }
 */
export function outlook(frames, overNow = null, dry = 60 / FUTURE_STEP_MIN) {
  if (!frames.length) return null;
  const over = frames.map((f) => f.say.over);
  if (overNow) {
    // falling now: it stops at the first picture from which a full hour (or all that is left) is dry
    // dry 'hour': by the pictures' own times (they need not be evenly spaced: Japan's go from 15 minutes to an hour)
    const span = (i) => (dry === 'hour' ? over.slice(i).filter((_, j) => Date.parse(frames[i + j].time) < Date.parse(frames[i].time) + 3600e3) : over.slice(i, i + dry));
    for (let i = 0; i < over.length; i++) if (span(i).every((o) => !o)) return { kind: 'stops', what: overNow, time: frames[i].time };
    return { kind: 'stays', what: overNow };
  }
  const first = over.findIndex(Boolean);
  return first < 0 ? { kind: 'none' } : { kind: 'starts', what: over[first], time: frames[first].time };
}

// ---------- Canada and Japan: their pictures are drawn in steps of rain (or snow) per hour, not radar strength.
// A rate becomes radar strength by the usual rules (rain Z = 200 R^1.6, snow Z = 2000 S^2 with S in mm of water an
// hour, about a centimetre of snow), so one colour scale and one "solid weather" test serve every source.
export const dbzOfRain = (mmh) => (mmh > 0 ? 10 * Math.log10(200 * mmh ** 1.6) : -99);
export const dbzOfSnow = (cmh) => (cmh > 0 ? 10 * Math.log10(2000 * cmh ** 2) : -99);

/** A reader for a picture drawn in steps: colours (hex) with the lower edge of each step; a pixel reads as the middle of its step. */
function steps(hex, lows, toDbz, near = 12) {
  const cols = hex.map((h) => [0, 2, 4].map((o) => parseInt(h.slice(o, o + 2), 16)));
  const val = lows.map((lo, i) => toDbz(i + 1 < lows.length ? Math.sqrt(lo * lows[i + 1]) : lo * 1.25));
  const memo = new Map();
  return (r, g, b) => {
    const key = (r << 16) | (g << 8) | b;
    let v = memo.get(key);
    if (v === undefined) {
      let bd = Infinity;
      v = -99;
      cols.forEach((c, i) => { const d = Math.abs(c[0] - r) + Math.abs(c[1] - g) + Math.abs(c[2] - b); if (d < bd) { bd = d; if (d <= near) v = val[i]; } });
      memo.set(key, v);
    }
    return v;
  };
}
// Environment and Climate Change Canada's radar mosaic, styles RADARURPPRECIPR14 (rain, mm/h) and ...S14 (snow, cm/h)
const CA_COLOURS = ['99ccff', '0099ff', '00ff66', '00cc00', '009900', '006600', 'ffff00', 'ffcc00', 'ff9900', 'ff6600', 'ff0000', 'ff0099', '9933cc', '660099'];
export const dbzOfCaRain = steps(CA_COLOURS, [0.1, 1, 2, 4, 8, 12, 16, 24, 32, 50, 64, 100, 125, 200], dbzOfRain);
export const dbzOfCaSnow = steps(CA_COLOURS, [0.1, 0.2, 0.3, 0.5, 0.75, 1, 1.5, 2, 3, 4, 5, 7.5, 10, 20], dbzOfSnow);
// its HRDPS weather model's precipitation rate, style PRECIPPRTMMH (mm of water an hour)
export const dbzOfCaModel = steps(['00007f', '0000e8', '007efe', '19fde5', '99fe65', 'fee500', 'fe6500', 'e70000', '7f0000'], [0.01, 0.05, 0.1, 0.5, 1, 5, 10, 20, 50], dbzOfRain, 30);
// The Swiss and Austrian mountains' own pictures (#561, src/radar_alps.js) are read first: a pure red of 5 to 127 is their
// dBZ. The German radar's and ICON-EU's colours have no such pixel (their pure reds are 160 and 254).
const alpsFirst = (read) => (r, g, b) => (g === 0 && b === 0 && r >= 5 && r <= 127 ? r : read(r, g, b));
// the German weather service's radar composite (RV: mm/h, its default style) and its ICON-EU model's hourly precipitation (LAWA scale, mm in the hour)
export const dbzOfDe = alpsFirst(steps(['33ffff', '1acc9a', '019934', '4db31b', '99cc01', 'cce601', 'ffff01', 'ffc401', 'ff8901', 'ff4501', 'fe0000', 'e5004c', 'cc0098', '6600cb', '0000fe'], [0.1, 0.2, 0.4, 1, 2, 3, 5, 7.5, 10, 15, 30, 45, 75, 100, 150], dbzOfRain));
export const dbzOfEuModel = alpsFirst(steps(['c0c0c0', 'fefec0', 'fefe5b', 'cff200', 'a0d625', '36c969', '00d7d7', '00a6dd', '0000fe', '9730c2', 'd926c7', 'fe0000', 'a00000', '606060'], [0.1, 2, 5, 10, 15, 20, 25, 30, 40, 60, 80, 100, 130, 160], dbzOfRain));
// the Japan Meteorological Agency's radar and rain forecast tiles (mm/h)
export const dbzOfJp = steps(['f2f2ff', 'a0d2ff', '218cff', '0041ff', 'faf500', 'ff9900', 'ff2800', 'b40068'], [0.3, 1, 5, 10, 20, 30, 50, 80], dbzOfRain);

/**
 * Canada's live radar as one grid: its snow picture and its rain picture (RGBA bytes, n x n). A cell drawn in the snow
 * picture is snow, otherwise rain where the rain picture has it.
 */
export function rainSnowGrid(rain, snowPic, n) {
  const dbz = new Int8Array(n * n), snow = new Uint8Array(n * n);
  for (let i = 0; i < n * n; i++) {
    const o = i * 4;
    const s = snowPic && snowPic[o + 3] >= 128 ? dbzOfCaSnow(snowPic[o], snowPic[o + 1], snowPic[o + 2]) : -99;
    const r = s < MIN_DBZ && rain && rain[o + 3] >= 128 ? dbzOfCaRain(rain[o], rain[o + 1], rain[o + 2]) : -99;
    const v = Math.round(Math.max(s, r));
    if (v < MIN_DBZ) continue;
    dbz[i] = Math.min(127, v);
    snow[i] = +(s >= MIN_DBZ);
  }
  return { dbz, snow, n };
}

// ---------- map tiles (Japan's radar, the terrain under the weather outside the USA): Web Mercator squares
const HALF_WORLD = Math.PI * R_EARTH;
/** The tiles at zoom z that cover a picture box, each with where it lands in the picture (0..1 from the west and north edges, and its width). */
export function tilesFor(bx, z) {
  const T = (2 * HALF_WORLD) / 2 ** z, W = bx[2] - bx[0], H = bx[3] - bx[1], out = [];
  for (let y = Math.floor((HALF_WORLD - bx[3]) / T); y <= Math.floor((HALF_WORLD - bx[1]) / T); y++) {
    for (let x = Math.floor((bx[0] + HALF_WORLD) / T); x <= Math.floor((bx[2] + HALF_WORLD) / T); x++) {
      out.push({ z, x, y, left: (x * T - HALF_WORLD - bx[0]) / W, top: (bx[3] - (HALF_WORLD - y * T)) / H, w: T / W, h: T / H });
    }
  }
  return out;
}

/**
 * Picture times for live radar: the newest and those `gapMin` and 2 x `gapMin` minutes before, from a list of times
 * (ISO, any order) that come every few minutes. Missing ones are skipped.
 */
export function liveTimes(all, gapMin = 20) {
  const ms = [...new Set(all.map((t) => Date.parse(t)).filter(Number.isFinite))].sort((a, b) => a - b);
  if (!ms.length) return [];
  const last = ms[ms.length - 1], iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, 'Z');
  return [2, 1, 0].map((k) => last - k * gapMin * 60e3).filter((t) => ms.includes(t)).map(iso);
}

/** Is this picture time on a whole hour that is a multiple of `every` (three by default) on the mountain's own clock? */
export function onThirdHour(time, tz, every = 3) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date(time)).map((p) => [p.type, +p.value]));
  return parts.minute === 0 && parts.hour % every === 0;
}

export const TICK_GAP = 9;   // % of the slider: centred labels this close touch ("12 PM" is about 32 px of a 340 px card)
/**
 * The slider's labels that fit: [{ pos (0..100), label, now }] in slider order. "Now" always stays; an hour label
 * closer than `gap` to "Now" or to the label kept before it is left out (hourly model frames right after "Now", as at
 * Zermatt, put "12 PM" on top of it).
 */
export function fitTicks(ticks, gap = TICK_GAP) {
  const nowPos = ticks.find((k) => k.now)?.pos;
  const out = [];
  for (const k of ticks) {
    if (!k.now) {
      if (nowPos != null && Math.abs(k.pos - nowPos) < gap) continue;
      const prev = out.findLast((o) => !o.now);
      if (prev && k.pos - prev.pos < gap) continue;
    }
    out.push(k);
  }
  return out;
}
