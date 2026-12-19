// Live radar and nowcast pictures for the Swiss and Austrian mountains (issue #561, docs/RADAR.md "Live radar and nowcast
// in the Alps"). A scheduled GitHub job (tools/radar_jobs/alps.py, .github/workflows/radar-alps.yml) cuts two open sources
// into one small picture per time and keeps them in R2 (the MAPS bucket):
//   ms  MeteoSwiss's radar precipitation composite, every 5 minutes, about 3 hours kept (CC BY 4.0, "Source: MeteoSwiss")
//   gs  GeoSphere Austria's INCA nowcast, the newest run: every 15 minutes for 3 hours (CC BY 4.0, "GeoSphere Austria")
// under <prefix>/index.json, <prefix>/ms/<YYYYMMDDHHMM>.png and <prefix>/gs/<run>/<YYYYMMDDHHMM>.png. The prefix is
// radar/alps for the live site and preview/radar/alps for the test site; the job writes the live copy only when the
// owner has switched it on, so until then the live site finds no index and the card is as before.
// Each picture covers its source's whole area (Web Mercator box `bb`), so one picture serves every mountain and the
// phone cuts out its own square (src/radar_alps.js). Anything missing or old here only leaves the `alps` part out of the
// answer: the card then shows what it showed before.
import { liveTimes } from '../src/radar.js';

export const ALPS_PREFIX = 'radar/alps';
/** Where this Worker reads the pictures: the test site sets RADAR_ALPS_PREFIX (tools/preview/wrangler.jsonc). */
export const prefixOf = (env) => env?.RADAR_ALPS_PREFIX || ALPS_PREFIX;
const PREFIX_RE = /^(preview\/)?radar\/alps$/;
const T_RE = /^\d{4}-\d\d-\d\dT\d\d:\d[05]:00Z$/;     // MeteoSwiss: every 5 minutes
const Q_RE = /^\d{4}-\d\d-\d\dT\d\d:(00|15|30|45):00Z$/;   // the nowcast: every quarter hour
const LIVE_MAX_MS = 3 * 3600e3;   // as the other live radar pictures (worker/radar.js MAX_AGE_MS)
const RUN_MAX_MS = 90 * 60e3;     // an older nowcast says little: the card goes on without it
const INDEX_TTL_MS = 60e3;
const stamp = (iso) => iso.replace(/[-:TZ]/g, '').slice(0, 12);
const okBox = (b, n) => Array.isArray(b) && b.length === 4 && b.every(Number.isFinite) && (n ? b[0] < b[2] && b[1] < b[3] : true);

let memo = { key: '', at: 0, index: null };
/** For tests: forget the index kept in memory. */
export const forgetAlps = () => { memo = { key: '', at: 0, index: null }; };

/** The index R2 holds, kept in this Worker's memory for a minute (one R2 read a minute at most, per Worker). */
export async function alpsIndex(env, prefix = ALPS_PREFIX, now = Date.now()) {
  if (!env?.MAPS || !PREFIX_RE.test(prefix)) return null;
  if (memo.key === prefix && now - memo.at < INDEX_TTL_MS) return memo.index;
  let index;
  try {
    const obj = await env.MAPS.get(`${prefix}/index.json`);
    index = obj ? JSON.parse(await obj.text()) : null;
  } catch { index = null; }
  memo = { key: prefix, at: now, index };
  return index;
}

/**
 * The `alps` part of the Alps' /api/radar answer, or null: { ms: { bb, area, live: [{ time, q }] }, gs: { bb, area, run,
 * frames: [{ time, q }] }, sig } with either part left out when it is missing or too old. Live pictures: the newest and
 * those 20 and 40 minutes before it, as the other sources. Nowcast: the newest run's pictures from now on.
 */
export function alpsPlan(index, now = Date.now()) {
  if (!index || typeof index !== 'object') return null;
  const out = {};
  const ms = index.ms;
  if (ms && okBox(ms.bb, true) && okBox(ms.area, true) && Array.isArray(ms.frames)) {
    const fresh = ms.frames.filter((t) => typeof t === 'string' && T_RE.test(t) && Date.parse(t) <= now + 5 * 60e3 && Date.parse(t) >= now - LIVE_MAX_MS);
    const live = liveTimes(fresh, 20).map((time) => ({ time, q: `l=a&k=ms&t=${time}` }));
    if (live.length) out.ms = { bb: ms.bb, area: ms.area, live };
  }
  const gs = index.gs;
  if (gs && okBox(gs.bb, true) && okBox(gs.area, true) && Q_RE.test(gs.run || '') && Array.isArray(gs.frames)) {
    const run = Date.parse(gs.run);
    if (run <= now + 5 * 60e3 && run >= now - RUN_MAX_MS) {
      const frames = gs.frames.filter((t) => typeof t === 'string' && Q_RE.test(t) && Date.parse(t) > run && Date.parse(t) <= run + 3 * 3600e3 + 60e3 && Date.parse(t) >= now - 10 * 60e3)
        .sort().map((time) => ({ time, q: `l=a&k=gs&r=${gs.run}&t=${time}` }));
      if (frames.length) out.gs = { bb: gs.bb, area: gs.area, run: gs.run, frames };
    }
  }
  if (!out.ms && !out.gs) return null;
  out.sig = `${out.ms?.live.at(-1).time || ''}|${out.gs?.run || ''}`;
  return out;
}

/** The R2 key of one picture the phone asks for (/api/radar/img?src=eu&l=a&k=ms|gs&t=&r=), or null when it is not one we keep. */
export function alpsKey(q, prefix = ALPS_PREFIX, now = Date.now()) {
  if (!PREFIX_RE.test(prefix) || q.l !== 'a') return null;
  const t = Date.parse(q.t);
  if (q.k === 'ms') return T_RE.test(q.t || '') && t <= now + 5 * 60e3 && t >= now - LIVE_MAX_MS ? `${prefix}/ms/${stamp(q.t)}.png` : null;
  if (q.k !== 'gs' || !Q_RE.test(q.t || '') || !Q_RE.test(q.r || '')) return null;
  const run = Date.parse(q.r);
  if (run > now + 5 * 60e3 || run < now - 4 * 3600e3 || t <= run || t > run + 3 * 3600e3 + 60e3) return null;
  return `${prefix}/gs/${stamp(q.r)}/${stamp(q.t)}.png`;
}

/**
 * One picture from R2, kept in Cloudflare's cache for an hour (a picture's name never changes what it holds), so a busy
 * hour costs R2 one read per picture and data centre. Null when it is not there (deleted, or never made).
 */
export async function alpsImage(q, env, prefix = ALPS_PREFIX, allow) {
  const key = alpsKey(q, prefix);
  if (!key || !env?.MAPS) return null;
  const cache = typeof caches !== 'undefined' ? caches.default : null, ckey = new Request(`https://r2.skiwithme.invalid/${key}`);
  const hit = cache && (await cache.match(ckey));
  if (hit) return hit;
  if (allow && !(await allow())) throw Object.assign(new Error('radar budget used up'), { status: 429 });
  const obj = await env.MAPS.get(key);
  if (!obj) return null;
  const out = new Response(await obj.arrayBuffer(), { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } });
  if (cache) await cache.put(ckey, out.clone());
  return out;
}

const INNER = new WeakSet();
/** Is this the inner call withAlps makes (the Alps' answer without `alps`)? */
export const isAlpsInner = (url) => INNER.has(url);
const json = (data, status, maxAge) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store' } });

/**
 * The Alps' /api/radar answer with `alps` added: `inner(url)` gives the answer as before (DWD's pictures). When DWD gave
 * nothing but R2 has pictures, the answer is these alone; when R2 has none, the answer is exactly as before.
 */
export async function withAlps(url, env, inner) {
  const u = new URL(url);
  INNER.add(u);
  const [res, alps] = await Promise.all([inner(u), alpsIndex(env, prefixOf(env)).then((i) => alpsPlan(i)).catch(() => null)]);
  if (!alps) return res;
  let body;
  try { body = res.ok ? await res.clone().json() : null; } catch { body = null; }
  return json({ ...(body || { src: u.searchParams.get('src'), tiles: false, live: [], future: [], made: null }), alps }, 200, 60);
}

/** GET /api/radar/img?src=eu&l=a&...: one picture from R2, or 404 (gone, or never made). */
export async function alpsImageResponse(q, env, allow) {
  const img = await alpsImage(q, env, prefixOf(env), allow);
  return img ? new Response(img.body, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } }) : json({ error: 'No picture here' }, 404, 60);
}
