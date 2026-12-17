// Météo-France's radar nowcast for France and western Switzerland (docs/RADAR.md, "Météo-France"): PIAF, its
// 5-minute precipitation nowcast for the next 3 hours, which starts from its radar mosaic. Licence Ouverte (Etalab 2.0),
// credit "Source : Météo-France". Read through its API portal with a free key, kept only as a Worker secret
// (METEOFRANCE_RADAR_KEY, else METEOFRANCE_API_KEY) and sent as the header `apikey`. With no key this source is off and
// the card is exactly as before (German radar where it reaches, ICON-EU).
//
// NOT YET TRIED AGAINST THE REAL SERVICE: written from the portal's published API description (its swagger file, read
// 2026-12-17) and the usual shape of Météo-France's WCS services. Every step checks what it gets and throws on anything
// unexpected, and the callers then fall back to the card as before.
//
// Why PIAF's grid service and not the radar mosaic itself (DPRadar): the mosaic API serves only its newest picture (no
// times to ask for, so a loop would need a scheduled job keeping pictures) and only as HDF5 or zipped BUFR, which need
// decoders far too heavy for a Worker. PIAF's WCS serves a small GeoTIFF of just the square asked for, at any of its
// times, which a few lines below can read. The picture for the phone is drawn here in the US radar's colours.
import { box, colourOfDbz, dbzOfRain, inEurope, SIZE } from '../src/radar.js';

export const MF = 'https://public-api.meteofrance.fr/pro/piaf/1.0/wcs/MF-NWP-HIGHRES-PIAF-001-FRANCE-WCS';
export const MF_HORIZON_MIN = 180;      // PIAF reaches 3 hours ahead
export const MF_RUN_MAX_AGE_MS = 90 * 60e3;
const RUN_RE = /^\d{4}-\d\d-\d\dT\d\d:\d[05]:00Z$/;
const ID_RE = /^[A-Z0-9_]{3,90}$/;
const R_EARTH = 6378137, D2R = Math.PI / 180;
const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, 'Z');

/** The key the Worker holds, or '' (source off). */
export const mfKey = (env) => (env && (env.METEOFRANCE_RADAR_KEY || env.METEOFRANCE_API_KEY)) || '';

/**
 * The precipitation coverages in the service's capabilities: { name, runs: [ISO run times, oldest first] } for the best
 * named one (a precipitation rate first), or null. Coverage ids are `<NAME>___<run with dots>`, e.g.
 * TOTAL_PRECIPITATION_RATE__GROUND_OR_WATER_SURFACE___2026-12-17T10.15.00Z.
 */
export function piafCoverages(capsXml) {
  const byName = new Map();
  for (const m of String(capsXml || '').matchAll(/<(?:wcs:)?CoverageId>\s*([A-Z0-9_]+?)___(\d{4}-\d\d-\d\dT\d\d)[.:](\d\d)[.:](\d\d)Z\s*</g)) {
    const t = Date.parse(`${m[2]}:${m[3]}:${m[4]}Z`);
    if (!Number.isFinite(t)) continue;
    if (!byName.has(m[1])) byName.set(m[1], new Set());
    byName.get(m[1]).add(iso(t));
  }
  const names = [...byName.keys()].filter((n) => /PRECIP/.test(n) && ID_RE.test(n));
  const name = names.find((n) => /RATE/.test(n)) || names.find((n) => /TOTAL/.test(n)) || names[0];
  return name ? { name, runs: [...byName.get(name)].sort() } : null;
}

/**
 * The card's pictures from PIAF: "live" are the starts of the newest run and of the runs 20 and 40 minutes before (each
 * run starts from the radar mosaic), "nowcast" the newest run every 15 minutes to 3 hours. The newest run used is on a
 * quarter hour, so a mountain's pictures change at most four times an hour (the service allows 50 requests a minute).
 * Null when there is no usable run.
 */
export function piafPlan(capsXml, now = Date.now()) {
  const cov = piafCoverages(capsXml);
  if (!cov) return null;
  const fresh = cov.runs.filter((r) => RUN_RE.test(r) && Date.parse(r) <= now && Date.parse(r) >= now - MF_RUN_MAX_AGE_MS);
  const newest = fresh.filter((r) => Date.parse(r) % (15 * 60e3) === 0).pop();
  if (!newest) return null;
  const t0 = Date.parse(newest), q = (run, t) => `l=p&c=${cov.name}&r=${run}&t=${iso(t)}`;
  const live = [40, 20, 0].map((m) => iso(t0 - m * 60e3)).filter((r) => fresh.includes(r)).map((r) => ({ time: r, q: q(r, Date.parse(r)) }));
  const nowcast = [];
  for (let m = 15; m <= MF_HORIZON_MIN; m += 15) nowcast.push({ time: iso(t0 + m * 60e3), q: q(newest, t0 + m * 60e3) });
  return { live, nowcast, run: newest };
}

/** The coverage request for one mountain's square (latitude and longitude around the picture, a little wider), or null. */
export function piafUrl(q, now = Date.now()) {
  const lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100, run = Date.parse(q.r), t = Date.parse(q.t);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !inEurope(lat, lon) || !ID_RE.test(q.c || '')) return null;
  if (!RUN_RE.test(q.r || '') || !RUN_RE.test(q.t || '') || run > now + 5 * 60e3 || run < now - 3 * 3600e3) return null;
  if (t < run || t > run + MF_HORIZON_MIN * 60e3) return null;
  const [w, s, e, n] = lonLatBox(lat, lon), dots = q.r.replace(/:/g, '.');
  return `${MF}/GetCoverage?service=WCS&version=2.0.1&coverageid=${q.c}___${dots}&subset=time(${q.t})&subset=lat(${s},${n})&subset=long(${w},${e})&format=image/tiff`;
}

/** The picture's square (src/radar.js box) as longitudes and latitudes, a few km wider, rounded to 0.01 degree. */
export function lonLatBox(lat, lon) {
  const [x0, y0, x1, y1] = box(lat, lon), lonOf = (x) => x / R_EARTH / D2R, latOf = (y) => (2 * Math.atan(Math.exp(y / R_EARTH)) - Math.PI / 2) / D2R;
  const r2 = (v, up) => (up ? Math.ceil(v * 100) : Math.floor(v * 100)) / 100;
  return [r2(lonOf(x0) - 0.05, false), r2(latOf(y0) - 0.05, false), r2(lonOf(x1) + 0.05, true), r2(latOf(y1) + 0.05, true)];
}

// ---------- a small GeoTIFF reader: one band, strips or tiles, no compression, Deflate or LZW, 8 to 64 bit numbers
const TYPE_SIZE = { 1: 1, 2: 1, 3: 2, 4: 4, 5: 8, 6: 1, 7: 1, 8: 2, 9: 4, 10: 8, 11: 4, 12: 8, 16: 8 };

/** Reads a GeoTIFF: { width, height, values: Float64Array (NaN where no data), west, north, dx, dy (degrees a pixel) }. */
export async function readTiff(buf) {
  const dv = new DataView(buf instanceof ArrayBuffer ? buf : buf.buffer.slice(buf.byteOffset, buf.byteOffset + buf.byteLength));
  const le = dv.getUint16(0) === 0x4949;
  if (!le && dv.getUint16(0) !== 0x4d4d) throw new Error('not a TIFF');
  if (dv.getUint16(2, le) !== 42) throw new Error('not a classic TIFF');
  const u16 = (o) => dv.getUint16(o, le), u32 = (o) => dv.getUint32(o, le);
  const ifd = u32(4), count = u16(ifd), tags = {};
  for (let k = 0; k < count; k++) {
    const e = ifd + 2 + k * 12, tag = u16(e), type = u16(e + 2), n = u32(e + 4), size = TYPE_SIZE[type] || 1;
    const at = n * size <= 4 ? e + 8 : u32(e + 8), vals = [];
    for (let i = 0; i < n && i < 1e6; i++) {
      const o = at + i * size;
      vals.push(type === 3 ? u16(o) : type === 4 ? u32(o) : type === 12 ? dv.getFloat64(o, le) : type === 11 ? dv.getFloat32(o, le) : type === 16 ? Number(dv.getBigUint64(o, le)) : dv.getUint8(o));
    }
    tags[tag] = type === 2 ? String.fromCharCode(...vals).replace(/\0+$/, '') : vals;
  }
  const width = tags[256]?.[0], height = tags[257]?.[0], bits = tags[258]?.[0] ?? 1, comp = tags[259]?.[0] ?? 1;
  const spp = tags[277]?.[0] ?? 1, fmt = tags[339]?.[0] ?? 1, pred = tags[317]?.[0] ?? 1;
  if (!(width > 0 && height > 0 && width * height <= 4e6)) throw new Error('TIFF size');
  if (spp !== 1 || ![8, 16, 32, 64].includes(bits) || ![1, 5, 8, 32946].includes(comp) || ![1, 2].includes(pred)) throw new Error('TIFF kind not read here');
  const scale = tags[33550], tie = tags[33922];
  if (!scale || !tie || tie.length < 6) throw new Error('TIFF has no place');
  const tiled = !!tags[322], tw = tiled ? tags[322][0] : width, th = tiled ? tags[323][0] : tags[278]?.[0] ?? height;
  const offs = tiled ? tags[324] : tags[273], lens = tiled ? tags[325] : tags[279];
  if (!offs || !lens || offs.length !== lens.length) throw new Error('TIFF layout');
  const across = Math.ceil(width / tw), bps = bits / 8, values = new Float64Array(width * height).fill(NaN);
  const nodata = tags[42113] != null && tags[42113] !== '' ? +tags[42113] : null;
  for (let k = 0; k < offs.length; k++) {
    let raw = new Uint8Array(dv.buffer, dv.byteOffset + offs[k], lens[k]);
    if (comp === 8 || comp === 32946) raw = await inflate(raw);
    else if (comp === 5) raw = lzw(raw);
    const bx = tiled ? (k % across) * tw : 0, by = tiled ? Math.floor(k / across) * th : k * th;
    const rows = Math.min(th, height - by), bd = new DataView(raw.buffer, raw.byteOffset, raw.byteLength);
    for (let y = 0; y < rows; y++) {
      let prev = 0;
      for (let x = 0; x < tw; x++) {
        const o = (y * tw + x) * bps;
        if (o + bps > raw.byteLength) break;
        let v = fmt === 3 ? (bits === 32 ? bd.getFloat32(o, le) : bd.getFloat64(o, le))
          : bits === 8 ? (fmt === 2 ? bd.getInt8(o) : bd.getUint8(o)) : bits === 16 ? (fmt === 2 ? bd.getInt16(o, le) : bd.getUint16(o, le)) : fmt === 2 ? bd.getInt32(o, le) : bd.getUint32(o, le);
        if (pred === 2 && fmt !== 3) { v += prev; prev = v; }
        if (bx + x >= width) continue;
        values[(by + y) * width + bx + x] = (nodata !== null && v === nodata) || !Number.isFinite(v) || v < -1e5 || v > 1e5 ? NaN : v;
      }
    }
  }
  // tie point: the pixel (i, j) at the place (x, y); degrees a pixel from the scale
  return { width, height, values, west: tie[3] - tie[0] * scale[0], north: tie[4] + tie[1] * scale[1], dx: scale[0], dy: scale[1] };
}

async function inflate(bytes) {
  const s = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate'));
  return new Uint8Array(await new Response(s).arrayBuffer());
}

/** TIFF's LZW (most significant bit first, with the early change). */
export function lzw(src) {
  const out = [];
  let dict = [], bitPos = 0, width = 9, prev = null;
  const reset = () => { dict = Array.from({ length: 258 }, (_, i) => (i < 256 ? [i] : null)); width = 9; };
  const read = () => {
    let v = 0;
    for (let i = 0; i < width; i++) { const b = bitPos >> 3; if (b >= src.length) return 257; v = (v << 1) | ((src[b] >> (7 - (bitPos & 7))) & 1); bitPos++; }
    return v;
  };
  reset();
  for (;;) {
    const code = read();
    if (code === 257) break;
    if (code === 256) { reset(); prev = null; continue; }
    let entry;
    if (code < dict.length && dict[code]) entry = dict[code];
    else if (prev && code === dict.length) entry = [...prev, prev[0]];
    else throw new Error('LZW');
    for (const b of entry) out.push(b);
    if (prev) dict.push([...prev, entry[0]]);
    prev = entry;
    if (dict.length + 1 >= 1 << width && width < 12) width++;
  }
  return Uint8Array.from(out);
}

/**
 * Millimetres an hour from the coverage's numbers. A rate is in kg m-2 s-1 in Météo-France's model services (1 = 3600 mm/h);
 * a grid of rates that already looks like mm/h (any value over 0.5) is taken as it is. Anything else is taken as the
 * water of 5 minutes (12 times an hour). An assumption until tried against the real service (docs/RADAR.md).
 */
export function toMmPerHour(name, values) {
  if (!/RATE/.test(name)) return (v) => v * 12;
  let max = 0;
  for (const v of values) if (v > max) max = v;
  return max > 0.5 ? (v) => v : (v) => v * 3600;
}

/**
 * The phone's 260 px picture of one mountain from the GeoTIFF: each pixel the nearest grid cell, in the US radar's
 * colours (rain strength by Z = 200 R^1.6). Throws when most of the square has no data (outside PIAF's area), so the
 * phone shows the card as before rather than a dry picture that is not known to be dry.
 */
export function piafPixels(tif, name, lat, lon) {
  const [x0, y0, x1, y1] = box(lat, lon), mm = toMmPerHour(name, tif.values), px = new Uint8Array(SIZE * SIZE * 4);
  let missing = 0;
  for (let j = 0; j < SIZE; j++) {
    const my = y1 - ((j + 0.5) / SIZE) * (y1 - y0), la = (2 * Math.atan(Math.exp(my / R_EARTH)) - Math.PI / 2) / D2R;
    const row = Math.floor((tif.north - la) / tif.dy);
    for (let i = 0; i < SIZE; i++) {
      const lo = (x0 + ((i + 0.5) / SIZE) * (x1 - x0)) / R_EARTH / D2R, col = Math.floor((lo - tif.west) / tif.dx);
      const v = row >= 0 && col >= 0 && row < tif.height && col < tif.width ? tif.values[row * tif.width + col] : NaN;
      if (Number.isNaN(v)) { missing++; continue; }
      const r = mm(v);
      if (!(r >= 0.1)) continue;
      const c = colourOfDbz(dbzOfRain(r)), o = (j * SIZE + i) * 4;
      px[o] = c[0]; px[o + 1] = c[1]; px[o + 2] = c[2]; px[o + 3] = 255;
    }
  }
  if (missing > SIZE * SIZE * 0.5) throw new Error('outside the nowcast area');
  return px;
}

// ---------- a small PNG writer (RGBA, 8 bit): zlib through CompressionStream, which Workers and Node both have
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (bytes) => { let c = 0xffffffff; for (const b of bytes) c = CRC[(c ^ b) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };

export async function png(rgba, w, h) {
  const raw = new Uint8Array((w * 4 + 1) * h);
  for (let y = 0; y < h; y++) raw.set(rgba.subarray(y * w * 4, (y + 1) * w * 4), y * (w * 4 + 1) + 1);
  const z = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());
  const chunk = (type, data) => {
    const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
    dv.setUint32(0, data.length);
    out.set([...type].map((c) => c.charCodeAt(0)), 4);
    out.set(data, 8);
    dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
    return out;
  };
  const ihdr = new Uint8Array(13), hv = new DataView(ihdr.buffer);
  hv.setUint32(0, w); hv.setUint32(4, h); ihdr.set([8, 6, 0, 0, 0], 8);
  const parts = [Uint8Array.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', ihdr), chunk('IDAT', z), chunk('IEND', new Uint8Array(0))];
  const out = new Uint8Array(parts.reduce((s, p) => s + p.length, 0));
  let o = 0;
  for (const p of parts) { out.set(p, o); o += p.length; }
  return out;
}
