import { count } from './usage.js';

export const UA = 'weski-build';
export const LAPSE = 0.0065; // °C per metre, standard atmosphere
export const HOURS = 7 * 24;
const FETCH_TIMEOUT_MS = 8000;

export const inUS = (lat, lon) => (lat > 24 && lat < 50 && lon > -125 && lon < -66) || (lat > 51 && lat < 72 && lon > -170 && lon < -129);
export const inCanada = (lat, lon) => lat > 41.5 && lat < 84 && lon > -141 && lon < -52;
export const inNordics = (lat, lon) => lat > 54 && lat < 72 && lon > 3 && lon < 32;
export const inNorway = (lat, lon) => lat > 57.5 && lat < 72 && lon > 4 && lon < 31.5;

const NOT_FOUND = '{"_notFound":true}';

/**
 * Answers this Worker fetched in the last SHARE_MS, by address. One weather call asks the same address more than once
 * (the NWS point of a site: by the forecast, then by the history capture), and every ask on a cold cache costs three
 * subrequests (cache.match, fetch, cache.put) of the free plan's 50. Within SHARE_MS the same address is asked once and
 * its text shared; each caller parses its own copy. Failures are not kept. Only in a Worker (where `caches` exists).
 * Keyed by the address alone, like the Cache API itself, so the extra headers of a caller do not split it.
 */
const SHARE_MS = 60e3;
const shared = new Map();
/**
 * How many requests this copy of the Worker had refused because the run had used up its outside requests ("Too many
 * subrequests"). Some callers carry on without the answer (station measurements, the MET Norway fill), so the history
 * keeper compares this count before and after a mountain: a forecast put together past the limit is never recorded.
 */
let refusals = 0;
export const limitRefusals = () => refusals;
export const noteRefusal = (e) => { if (/too many subrequests/i.test(e?.message || '')) refusals++; };

function share(key, ask) {
  const load = async () => {
    try { return await ask(); } catch (e) { noteRefusal(e); throw e; }
  };
  if (typeof caches === 'undefined') return load(); // not in a Worker (tests, the offline tools): nothing to save
  const now = Date.now();
  const hit = shared.get(key);
  if (hit && now - hit.at < SHARE_MS) return hit.text;
  for (const [k, v] of shared) if (now - v.at >= SHARE_MS) shared.delete(k);
  const text = load();
  shared.set(key, { at: now, text });
  text.catch(() => { if (shared.get(key)?.text === text) shared.delete(key); });
  return text;
}
/** For tests: forget what was shared. */
export const forgetShared = () => shared.clear();

/**
 * Fetch JSON through Cloudflare's cache for ttl seconds (the upstream's own expiry when it is longer, unless `exactTtl`).
 * With `notFoundTtl` a 404 is kept that long too, so a place a source does not cover is not asked again on every request.
 * With `share: false` the text is not kept in memory: for many large answers that one call reads once (worker/snowmap.js).
 */
export async function cachedJson(url, ttl, headers = {}, opts = {}) {
  const ask = () => cachedJsonText(url, ttl, headers, opts);
  const body = await (opts.share === false ? ask() : share(`json ${url}`, ask));
  if (body === NOT_FOUND) throw new Error('weather source 404');
  return JSON.parse(body);
}

async function cachedJsonText(url, ttl, headers, { timeoutMs = FETCH_TIMEOUT_MS, exactTtl = false, notFoundTtl = 0 } = {}) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(url);
  const hit = cache && (await cache.match(key));
  if (hit) {
    return hit.text();
  }
  count('out:weather');
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/geo+json, application/json', ...headers }, signal: AbortSignal.timeout(timeoutMs) });
  if (res.status === 404 && notFoundTtl > 0 && cache) {
    await cache.put(key, new Response(NOT_FOUND, { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${notFoundTtl}` } }));
  }
  if (!res.ok) throw new Error(`weather source ${res.status}`);
  const body = await res.text();
  JSON.parse(body); // a malformed answer throws here, before it is cached (issue #221)
  const exp = Date.parse(res.headers.get('expires') || '') || 0;
  const age = exactTtl ? ttl : Math.max(ttl, Math.round((exp - Date.now()) / 1000));
  if (cache) await cache.put(key, new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${age}` } }));
  return body;
}

/**
 * Fetch text (CSV, plain text) through Cloudflare's cache for ttl seconds, like cachedJson. A failure throws; nothing
 * that failed is cached. Used by the measured-history adapters (worker/obs/) whose sources answer in CSV.
 */
export function cachedText(url, ttl, headers = {}, opts = {}) {
  return share(`text ${url}`, () => cachedTextRaw(url, ttl, headers, opts));
}

async function cachedTextRaw(url, ttl, headers, { timeoutMs = FETCH_TIMEOUT_MS } = {}) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(url);
  const hit = cache && (await cache.match(key));
  if (hit) return hit.text();
  count('out:weather');
  const res = await fetch(url, { headers: { 'user-agent': UA, ...headers }, signal: AbortSignal.timeout(timeoutMs) });
  if (!res.ok) throw new Error(`weather source ${res.status}`);
  const body = await res.text();
  if (cache) await cache.put(key, new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': `public, max-age=${ttl}` } }));
  return body;
}

// ---------- local time helpers
export function localParts(ms, tz) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  const p = Object.fromEntries(f.formatToParts(new Date(ms)).map((x) => [x.type, x.value]));
  return { date: `${p.year}-${p.month}-${p.day}`, hour: +p.hour, min: p.minute };
}
/**
 * UTC start times (ms) of each hour from the start of today (local), for 7 days. The start is the first hour of the local
 * date, not hour 0: on the day clocks go forward at midnight (America/Santiago) there is no 00:00 (issue #221).
 */
export function hourGrid(tz, now = Date.now()) {
  let t = Math.floor(now / 3600e3) * 3600e3;
  const today = localParts(t, tz).date;
  for (let i = 0; i < 30 && localParts(t - 3600e3, tz).date === today; i++) t -= 3600e3;
  return Array.from({ length: HOURS }, (_, i) => t + i * 3600e3);
}
/**
 * Local label of the hour that holds `ms`. Hours start on the UTC hour, so in a half-hour time zone (Tehran, Kolkata,
 * St John's) the label carries the real local minutes ("08:30"), never a whole hour that is 30 minutes off (issue #551).
 */
export const hourLabel = (ms, tz) => { const p = localParts(Math.floor(ms / 3600e3) * 3600e3, tz); return `${p.date}T${String(p.hour).padStart(2, '0')}:${p.min}`; };

/** Sunrise and sunset (NOAA's simple formula, about a minute's accuracy) as local "YYYY-MM-DDTHH:MM". */
export function sunTimes(dateStr, lat, lon, tz) {
  const d0 = Date.UTC(+dateStr.slice(0, 4), +dateStr.slice(5, 7) - 1, +dateStr.slice(8, 10));
  const n = Math.round((d0 - Date.UTC(+dateStr.slice(0, 4), 0, 1)) / 864e5) + 1;
  const g = (2 * Math.PI / 365) * (n - 1 + 0.5);
  const eq = 229.18 * (0.000075 + 0.001868 * Math.cos(g) - 0.032077 * Math.sin(g) - 0.014615 * Math.cos(2 * g) - 0.040849 * Math.sin(2 * g));
  const dec = 0.006918 - 0.399912 * Math.cos(g) + 0.070257 * Math.sin(g) - 0.006758 * Math.cos(2 * g) + 0.000907 * Math.sin(2 * g) - 0.002697 * Math.cos(3 * g) + 0.00148 * Math.sin(3 * g);
  const la = lat * Math.PI / 180;
  const c = (Math.cos(90.833 * Math.PI / 180) / (Math.cos(la) * Math.cos(dec))) - Math.tan(la) * Math.tan(dec);
  const ha = Math.acos(Math.max(-1, Math.min(1, c))) * 180 / Math.PI;
  const fmt = (mins) => { const ms = d0 + mins * 60e3; const p = localParts(ms, tz); return `${p.date}T${String(p.hour).padStart(2, '0')}:${p.min}`; };
  return [fmt(720 - 4 * (lon + ha) - eq), fmt(720 - 4 * (lon - ha) - eq)];
}

// ---------- weather codes (WMO, as the app's describeCode reads them)
export function codeFrom({ snowCm = 0, rainMm = 0, cloud = 0, fog = false, thunder = false, freezing = false, sleet = false }) {
  if (thunder) return 95;
  if (snowCm > 0.05 && !sleet) return snowCm >= 1.5 ? 75 : snowCm >= 0.3 ? 73 : 71;
  if (sleet) return 68;
  if (rainMm > 0.1) return freezing ? 66 : rainMm >= 2.5 ? 63 : 61;
  if (fog) return 45;
  return cloud < 20 ? 0 : cloud < 70 ? 2 : 3;
}

/** Windchill (Environment Canada / NWS formula), °C, wind m/s. */
export const windChill = (t, ms) => { const v = ms * 3.6; return t <= 10 && v > 4.8 ? 13.12 + 0.6215 * t - 11.37 * v ** 0.16 + 0.3965 * t * v ** 0.16 : t; };
