// Second forecast models for confidence (issue #555): NOAA GFS and ECMWF IFS, cut to our resorts by the scheduled
// GitHub job (tools/models/extract.py, .github/workflows/forecast-models.yml) and kept in R2 (the MAPS bucket) under
// forecast/models/<model>/ (the test site reads preview/forecast/models/). Each model run is 64 small gzipped shards;
// a resort's shard is fnv1a32(id) % 64. Reading costs one R2 read per model for latest.json and one for the shard, both
// kept in Cloudflare's cache, so a busy resort costs R2 almost nothing.
//
// The 3-hourly values are turned into the hours of the forecast grid: temperature, wind and cloud are interpolated in
// a straight line between two steps; the precipitation of a step's interval is spread evenly over its hours (as the NWS
// blocks are); the gust of an interval is used for each of its hours. Hours before the run's first step or after its
// last are unknown (null, `filled`), never copied. Temperature is corrected from the model cell's ground height to the
// site's (LAPSE). Rain or snow is decided at the site as for the NWS (docs/FORECAST_SCORING.md, "Weather inputs"):
// snow at 0 °C or colder, rain above 2 °C, the model's own snow part in between; snow is 1 cm per mm of water.

import { LAPSE, codeFrom, hourLabel, windChill } from '../weather-util.js';

export const SHARDS = 64;
const HOUR = 3600e3;
const LATEST_TTL_S = 600;
const SHARD_TTL_S = 6 * 3600;
const MAX_AGE_H = 30; // a run older than this is not used (two missed GFS runs, or one missed ECMWF run plus a margin)

export const MODEL_SOURCES = [
  { id: 'gfs', label: 'NOAA GFS', family: 'gfs' },
  { id: 'ecmwf', label: 'ECMWF IFS', family: 'ecmwf_ifs' },
];

export function fnv1a(s) {
  let h = 0x811c9dc5;
  for (const b of new TextEncoder().encode(s)) h = Math.imul(h ^ b, 0x01000193) >>> 0;
  return h;
}
export const shardOf = (id) => String(fnv1a(id) % SHARDS).padStart(2, '0');

const prefixOf = (env) => env?.MODELS_PREFIX || 'forecast/models';

async function gunzipText(stream) {
  return new Response(stream.pipeThrough(new DecompressionStream('gzip'))).text();
}

/**
 * An R2 object as text, kept in this Worker's memory for `ttl` seconds (the key carries the run, so a new run is a new
 * key). Not through Cloudflare's cache: there a miss costs three subrequests (match, R2 get, put) and a hit one, the same
 * as the R2 get itself, so the cache saved nothing of the free plan's 50 per call (overseer review of #557).
 */
const MEMORY_MAX = 36;
const memory = new Map();
export async function r2Text(env, key, ttl) {
  const now = Date.now();
  const hit = memory.get(key);
  if (hit && now - hit.at < ttl * 1000) return hit.text;
  // two readers of the same object in one call (the second models and the model snowfall) share one R2 read
  if (reading.has(key)) return reading.get(key);
  const p = (async () => {
    const obj = await env.MAPS?.get(key);
    if (!obj) return null;
    const text = key.endsWith('.gz') ? await gunzipText(obj.body) : await obj.text();
    memory.delete(key);
    memory.set(key, { at: now, text });
    while (memory.size > MEMORY_MAX) memory.delete(memory.keys().next().value);
    return text;
  })();
  reading.set(key, p);
  try {
    return await p;
  } finally {
    reading.delete(key);
  }
}
const reading = new Map();
/** For tests: forget the objects kept in memory. */
export const forgetModels = () => memory.clear();

const runKey = (iso) => iso.replace(/[-:TZ]/g, '');

/** The cells of one resort in a model's newest run, or null when R2 has none for it. */
export async function readModel(env, model, id, now = Date.now(), read = r2Text, maxAgeH = MAX_AGE_H) {
  const prefix = prefixOf(env);
  const latest = await read(env, `${prefix}/${model}/latest.json`, LATEST_TTL_S);
  if (!latest) return null;
  const m = JSON.parse(latest);
  const runMs = Date.parse(m.run.replace(/Z$/, ':00Z'));
  if (!Number.isFinite(runMs) || now - runMs > maxAgeH * HOUR) return null;
  const text = await read(env, `${prefix}/${model}/${runKey(m.run)}/${shardOf(id)}.json.gz`, SHARD_TTL_S);
  if (!text) return null;
  const shard = JSON.parse(text);
  const pair = shard.resorts?.[id];
  if (!pair) return null;
  const snow = shard.snow?.[id];
  return {
    model, family: shard.family, label: shard.label, km: shard.km, run: shard.run, runMs, steps: shard.steps, summit: shard.cells[pair[0]], base: shard.cells[pair[1]],
    ...(shard.zeroSteps ? { zeroSteps: shard.zeroSteps } : {}),
    ...(Array.isArray(snow) && typeof shard.snowStart === 'string' ? { snow: { start: Date.parse(shard.snowStart.replace(/Z$/, ':00Z')), step: shard.snowStep ?? 6, summit: snow[0], base: snow[1] } } : {}),
  };
}

/**
 * The `modelSnow` field of `/api/weather` (score 2.1.0, issue #582): GFS's snowfall of the last 14 days at the resort's
 * summit and base, `{ source: 'gfs', label, km, run, days: [{ date, summitCm, baseCm }] }`, local dates oldest first.
 * Each 6-hour block goes on the local date of its middle hour; a date is null at a site when one of its blocks is unknown
 * (a run missing from the archive). Null when R2 has no recent GFS run with snow for the resort. Reads the same shard as
 * the second models, so it costs no extra read.
 */
export async function modelSnowFor(env, id, tz, now = Date.now(), read = r2Text) {
  try {
    const m = await readModel(env, 'gfs', id, now, read);
    const snow = m?.snow;
    if (!snow || !Number.isFinite(snow.start) || !(snow.step > 0) || !Array.isArray(snow.summit) || !Array.isArray(snow.base)) return null;
    const byDate = new Map();
    const n = Math.max(snow.summit.length, snow.base.length);
    for (let i = 0; i < n; i++) {
      const date = hourLabel(snow.start + (i + 0.5) * snow.step * HOUR, tz).slice(0, 10);
      const d = byDate.get(date) ?? { date, summitCm: 0, baseCm: 0 };
      for (const [k, arr] of [['summitCm', snow.summit], ['baseCm', snow.base]]) {
        const v = arr[i];
        d[k] = d[k] == null || !Number.isFinite(v) || v < 0 ? null : d[k] + v / 10;
      }
      byDate.set(date, d);
    }
    const days = [...byDate.values()].map((d) => ({ date: d.date, summitCm: round(d.summitCm, 1), baseCm: round(d.baseCm, 1) }));
    return days.length ? { source: 'gfs', label: m.label, km: m.km, run: m.run, days } : null;
  } catch (e) {
    console.error('model snow read failed', { id, message: e.message });
    return null;
  }
}

const val = (a, k, scale) => (a?.[k] == null ? null : a[k] / scale);

/** One cell's steps as hours on the forecast grid, at the site's height. */
export function cellHours(cell, steps, runMs, grid, alt) {
  const times = steps.map((s) => runMs + s * HOUR);
  const dT = cell.z == null || !Number.isFinite(alt) ? 0 : (cell.z - alt) * LAPSE;
  return grid.map((ms) => {
    const k = times.findIndex((t) => t > ms); // the step whose interval holds this hour
    const empty = { t: null, feels: null, wind: null, gust: null, dir: null, cloud: null, pop: null, snow: null, rain: null, vis: null, frz: null, acc: 3, filled: true, code: null };
    if (k < 0 || ms < runMs) return empty;
    const t1 = times[k], t0 = k === 0 ? runMs : times[k - 1];
    const span = (t1 - t0) / HOUR;
    const lerp = (key, scale) => {
      const b = val(cell[key], k, scale);
      if (k === 0) return null; // no step-0 value is fetched: the first hours of a run stay unknown
      const a = val(cell[key], k - 1, scale);
      return a == null || b == null ? null : a + ((b - a) * (ms - t0)) / (t1 - t0);
    };
    const tc = lerp('t', 10);
    const t = tc == null ? null : tc + dT;
    const wind = lerp('w', 10);
    const p = val(cell.p, k, 10), f = val(cell.f, k, 10);
    const mm = p == null ? null : p / span;
    let snow = null, rain = null;
    if (mm != null && t != null) {
      const part = t <= 0 ? 1 : t > 2 ? 0 : (f ?? (t <= 1 ? 0.5 : 0));
      snow = mm * part;
      rain = mm * (1 - part);
    }
    const gustRaw = val(cell.g, k, 10);
    const gust = wind == null ? null : Math.max(wind, gustRaw ?? wind);
    const cloud = lerp('c', 1);
    // GFS visibility reads near 0 m in most snow, so the models are compared without it (the engine's unknown visibility)
    const vis = null;
    const known = t != null && wind != null && snow != null;
    const sleet = snow > 0.05 && rain > 0.05;
    return {
      t, feels: t == null || wind == null ? null : windChill(t, wind), wind, gust, dir: null, cloud, pop: null, snow, rain, vis, frz: null,
      acc: span, filled: !known,
      code: snow == null ? null : codeFrom({ snowCm: snow, rainMm: rain, cloud: cloud ?? 0, sleet }),
    };
  });
}

const round = (x, d) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);

/** Hourly in the Open-Meteo shape the engine reads (only `hourly`: the models feed confidence, never the shown numbers). */
export function hourlyOf(hours, labels) {
  const H = (k, d) => hours.map((h) => round(h[k], d));
  return { hourly: { time: labels, temperature_2m: H('t', 1), apparent_temperature: H('feels', 1), snowfall: H('snow', 2), wind_speed_10m: H('wind', 1), wind_gusts_10m: H('gust', 1), weather_code: hours.map((h) => h.code), visibility: H('vis', 0) } };
}

/**
 * The second models for a listed resort: every model R2 holds a recent run of, except those of the main source's own
 * family (MET Norway's global forecast is ECMWF IFS, so ECMWF is no second opinion outside the Nordics). `independent`
 * is false where the main source already blends that model (the NWS grid starts from the National Blend of Models,
 * which draws on GFS and ECMWF among others).
 */
export async function modelsFor(env, { id, place }, mainFamily, grid, labels, now = Date.now(), read = r2Text) {
  const out = [];
  for (const src of MODEL_SOURCES) {
    if (src.family === mainFamily) continue;
    try {
      const m = await readModel(env, src.id, id, now, read);
      if (!m?.summit || !m.base) continue;
      out.push({
        id: src.id, label: m.label, family: m.family, run: m.run, resolutionKm: m.km, independent: mainFamily !== 'ncep_blend',
        summit: hourlyOf(cellHours(m.summit, m.steps, m.runMs, grid, place.top), labels),
        base: hourlyOf(cellHours(m.base, m.steps, m.runMs, grid, place.base), labels),
      });
    } catch (e) {
      console.error('model read failed', { model: src.id, message: e.message });
    }
  }
  return out;
}

/**
 * GeoSphere Austria's 1 km model (worker/sources/geosphere-nwp.js) as a second model, for resorts inside Austria only:
 * its free limit (240 requests an hour for every Austrian resort together) cannot carry the whole Alpine domain. Two
 * requests per call (summit and base), each cached an hour.
 */
export async function geosphereModel({ place }, mainFamily, grid, labels, nwp, inAustria) {
  if (mainFamily === nwp.family() || !inAustria(place.lat, place.lon) || !inAustria(place.blat, place.blon)) return null;
  const [s, b] = await Promise.all([nwp.fetchPoint(place.lat, place.lon, place.top, place.tz, grid), nwp.fetchPoint(place.blat, place.blon, place.base, place.tz, grid)]);
  if (!s.hours.some((h) => !h.filled) || !b.hours.some((h) => !h.filled)) return null;
  return { id: 'geosphere', label: 'GeoSphere Austria', family: nwp.family(), run: Number.isFinite(s.issued) ? new Date(s.issued).toISOString() : null, resolutionKm: 1, independent: true, summit: hourlyOf(s.hours, labels), base: hourlyOf(b.hours, labels) };
}

/** The MeteoSwiss ICON-CH central forecast (days 0 to 5) of a stored ensemble record, as a second model. */
export function meteoswissSecond(record, grid, labels, model) {
  const m = record ? model(record, null, grid) : null;
  if (!m || !m.summit.hours.some((h) => !h.filled) || !m.base.hours.some((h) => !h.filled)) return null;
  return { id: 'meteoswiss', label: 'MeteoSwiss', family: 'icon_ch', run: m.issued ? new Date(m.issued).toISOString() : null, resolutionKm: 1, independent: true, summit: hourlyOf(m.summit.hours, labels), base: hourlyOf(m.base.hours, labels) };
}
