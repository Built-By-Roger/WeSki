// Radar pictures cut by this server from grids a scheduled GitHub job puts in R2 (issue #559, docs/RADAR.md "Fresher US
// forecast pictures"). tools/radar_jobs/grids.py writes one file per run: every frame on one Web Mercator grid, one
// byte a cell in the Iowa Mesonet's N0Q colour table, each frame in gzipped bands of rows; tools/radar_jobs/upload.mjs
// puts it in the MAPS bucket under radar/grids/<source>/ (the test site reads preview/radar/grids/).
//
//   hrrr  NOAA's HRRR simulated radar, taken straight from NOAA's open data on AWS 70 to 90 minutes after each hourly
//         run starts: newer than the Iowa Mesonet's pictures of the same model (about two hours after). The US plan
//         offers it when its run is newer than the Mesonet's, else the Mesonet as before.
//
// A picture is the same 260 px square as every other (src/radar.js box()), drawn as a palette PNG in the N0Q colours,
// so the phone reads it with dbzOfForecast like the Mesonet's. Cost: one ranged R2 read a picture (the run's index is
// kept in memory), each picture kept in Cloudflare's cache for an hour, so everyone looking at one mountain shares it.
// Kept free of the other server files so the preview site (tools/preview/worker.js) can serve it too.
import { box, inMosaic, SIZE, N0Q_HEX, FUTURE_HOURS, FUTURE_STEP_MIN } from '../src/radar.js';

const RUN_RE = /^\d{12}$/;
const MAX_AGE_MS = 12 * 3600e3;        // as the Mesonet's runs (worker/radar.js RUN_MAX_AGE_MS)
const LATEST_TTL_MS = 60e3;
const RUN_TTL_MS = 3600e3;
export const GRIDS = {
  hrrr: { inside: inMosaic, label: 'NOAA HRRR' },
};

const prefixOf = (env) => env?.RADAR_GRIDS_PREFIX || 'radar/grids';
// The Worker's bindings, given by radarResponse at each request (the same for every request of one Worker), so the plan
// code in worker/radar.js needs no extra argument. gridsEnv() reads them back.
let bound = null;
export function gridsEnv(env) {
  if (env !== undefined) bound = env;
  return bound;
}
/** 2026-12-17T03:00:00Z -> 202612170300 (tools/radar_jobs/upload.mjs). */
export const runKey = (iso) => iso.replace(/[-:]/g, '').replace('T', '').slice(0, 12);
const runMs = (key) => Date.UTC(+key.slice(0, 4), +key.slice(4, 6) - 1, +key.slice(6, 8), +key.slice(8, 10), +key.slice(10, 12));

// small JSON files from R2, kept in this Worker's memory (an R2 read costs as much as a cache lookup)
const memory = new Map();
async function r2Json(env, key, ttl, now) {
  const hit = memory.get(key);
  if (hit && now - hit.at < ttl) return hit.v;
  const obj = await env?.MAPS?.get(key);
  const v = obj ? JSON.parse(await obj.text()) : null;
  memory.set(key, { at: now, v });
  while (memory.size > 16) memory.delete(memory.keys().next().value);
  return v;
}
/** For tests: forget what is kept in memory. */
export const forgetGrids = () => memory.clear();

/**
 * The US forecast pictures from the newest HRRR grid in R2, or null. Offered only when its run is newer than the
 * Mesonet's (`mesonetInit`, ISO or null) and it holds every quarter hour of the card's 12 hours (when the Mesonet has
 * nothing, whatever it holds). One run per answer, as for the Mesonet.
 * -> { init, frames: [{ time, q }] }, q going after /api/radar/img?src=us&lat=&lon=&
 */
export async function hrrrFuture(env, mesonetInit, now = Date.now()) {
  let m;
  try { m = await r2Json(env, `${prefixOf(env)}/hrrr/latest.json`, LATEST_TTL_MS, now); } catch { return null; }
  if (!m || m.source !== 'hrrr' || !Array.isArray(m.frames)) return null;
  const init = Date.parse(m.run);
  if (!Number.isFinite(init) || init > now || init < now - MAX_AGE_MS) return null;
  const mes = Date.parse(mesonetInit);
  if (Number.isFinite(mes) && init <= mes) return null;
  const step = FUTURE_STEP_MIN * 60e3, first = Math.ceil((now + 5 * 60e3) / step) * step, need = (FUTURE_HOURS * 60) / FUTURE_STEP_MIN;
  const byTime = new Map(m.frames.map((f, k) => [Date.parse(f.time), k]));
  const frames = [];
  for (let n = 0; n < need; n++) {
    const t = first + n * step;
    if (byTime.has(t)) frames.push({ time: new Date(t).toISOString().replace(/\.\d+Z$/, 'Z'), q: `l=h&g=hrrr&run=${runKey(m.run)}&k=${byTime.get(t)}` });
  }
  if (!frames.length || (Number.isFinite(mes) && frames.length < need)) return null;
  return { init: new Date(init).toISOString().replace(/\.\d+Z$/, 'Z'), frames };
}

/** Which grid cells a mountain's picture reads: [column of each picture column], [row of each picture row] (-1 = off the grid). */
export function sampling(grid, lat, lon) {
  const [w, s, e, n] = box(lat, lon), cols = new Int32Array(SIZE), rows = new Int32Array(SIZE);
  for (let k = 0; k < SIZE; k++) {
    const c = Math.floor((w + ((k + 0.5) * (e - w)) / SIZE - grid.x0) / grid.px);
    const r = Math.floor((grid.y0 - (n - ((k + 0.5) * (n - s)) / SIZE)) / grid.px);
    cols[k] = c >= 0 && c < grid.w ? c : -1;
    rows[k] = r >= 0 && r < grid.h ? r : -1;
  }
  return { cols, rows };
}

const gunzip = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer());
const deflate = async (bytes) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer());

const CRC = new Uint32Array(256).map((_, n) => { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc32 = (b) => { let c = 0xffffffff; for (const x of b) c = CRC[(c ^ x) & 255] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
const PLTE = Uint8Array.from({ length: 768 }, (_, i) => parseInt(N0Q_HEX.slice(i * 2, i * 2 + 2), 16) || 0);

/** One palette PNG, n x n, from palette indexes (0 = transparent), in the N0Q colours. */
export async function palettePng(idx, n) {
  const raw = new Uint8Array(n * (n + 1));
  for (let y = 0; y < n; y++) raw.set(idx.subarray(y * n, y * n + n), y * (n + 1) + 1);   // filter byte 0 per row
  const chunk = (type, data) => {
    const out = new Uint8Array(12 + data.length), dv = new DataView(out.buffer);
    dv.setUint32(0, data.length);
    out.set(new TextEncoder().encode(type), 4);
    out.set(data, 8);
    dv.setUint32(8 + data.length, crc32(out.subarray(4, 8 + data.length)));
    return out;
  };
  const ihdr = new Uint8Array(13), dv = new DataView(ihdr.buffer);
  dv.setUint32(0, n); dv.setUint32(4, n); ihdr.set([8, 3, 0, 0, 0], 8);
  const parts = [Uint8Array.of(137, 80, 78, 71, 13, 10, 26, 10), chunk('IHDR', ihdr), chunk('PLTE', PLTE), chunk('tRNS', Uint8Array.of(0)), chunk('IDAT', await deflate(raw)), chunk('IEND', new Uint8Array(0))];
  const png = new Uint8Array(parts.reduce((a, p) => a + p.length, 0));
  let o = 0;
  for (const p of parts) { png.set(p, o); o += p.length; }
  return png;
}

/**
 * The picture a query names, as PNG bytes; null when the query is not one this app makes (-> 400); throws with
 * status 404 when R2 has no such run. q: { g, run, k, lat, lon }.
 */
export async function gridPicture(env, q, now = Date.now()) {
  const src = Object.hasOwn(GRIDS, q.g) ? GRIDS[q.g] : null, k = +q.k;
  const lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100;
  if (!src || !RUN_RE.test(q.run || '') || !/^\d{1,3}$/.test(q.k || '') || !Number.isFinite(lat) || !Number.isFinite(lon) || !src.inside(lat, lon)) return null;
  const t = runMs(q.run);
  if (!(t <= now) || t < now - MAX_AGE_MS) return null;
  const base = `${prefixOf(env)}/${q.g}/${q.run}`;
  const m = await r2Json(env, `${base}.json`, RUN_TTL_MS, now);
  const f = m?.frames?.[k];
  if (!f) throw Object.assign(new Error('no such radar grid'), { status: 404 });
  const g = m.grid, { cols, rows } = sampling(g, lat, lon);
  const used = [...rows].filter((r) => r >= 0);
  const idx = new Uint8Array(SIZE * SIZE);
  if (used.length) {
    const b0 = Math.floor(Math.min(...used) / g.band), b1 = Math.floor(Math.max(...used) / g.band);
    const obj = await env.MAPS.get(`${base}.bin`, { range: { offset: f.o[b0], length: f.o[b1 + 1] - f.o[b0] } });
    if (!obj) throw Object.assign(new Error('no such radar grid'), { status: 404 });
    const bytes = new Uint8Array(await obj.arrayBuffer());
    const bands = await Promise.all(Array.from({ length: b1 - b0 + 1 }, (_, i) => gunzip(bytes.subarray(f.o[b0 + i] - f.o[b0], f.o[b0 + i + 1] - f.o[b0]))));
    for (let y = 0; y < SIZE; y++) {
      const r = rows[y];
      if (r < 0) continue;
      const band = bands[Math.floor(r / g.band) - b0], off = (r % g.band) * g.w;
      for (let x = 0; x < SIZE; x++) if (cols[x] >= 0) idx[y * SIZE + x] = band[off + cols[x]];
    }
  }
  return palettePng(idx, SIZE);
}

/** /api/radar/img?l=h&g=&run=&k=&lat=&lon= : one picture, kept in Cloudflare's cache for everyone for an hour. */
export async function gridResponse(env, q, now = Date.now()) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(`https://radar-grids.invalid/${q.g}/${q.run}/${q.k}?lat=${(+q.lat).toFixed(2)}&lon=${(+q.lon).toFixed(2)}&p=${prefixOf(env)}`);
  const hit = cache && (await cache.match(key));
  if (hit) return hit;
  const png = await gridPicture(env, q, now);
  if (!png) return null;
  const res = new Response(png, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } });
  if (cache) await cache.put(key, res.clone());
  return res;
}
