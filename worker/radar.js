// Radar pictures for the mountain weather screen (src/radarview.js), from the US National Weather Service's MRMS
// mosaic (public domain, no fee, no key). The phone asks this server, not the weather service: the pictures are kept
// in Cloudflare's cache, so a busy mountain costs the weather service one request per picture, and the phone's
// address never reaches it. See docs/RADAR.md.
// Forecast pictures ("future radar") are the HRRR weather model's simulated radar, drawn by the Iowa Environmental
// Mesonet of Iowa State University (public domain, credit appreciated).
//   GET /api/radar                              -> { latest, times: [7 picture times, newest last], future: { init, frames: [{ m, time }] } | null }
//   GET /api/radar/img?l=b|t&lat=&lon=&t=<time> -> a 260 px PNG: reflectivity (b) or precipitation type (t)
//   GET /api/radar/img?l=f&lat=&lon=&m=<minutes into the run, 4 digits>&init=<run time> -> a forecast picture
// Kept free of the other server files so the preview site (tools/preview/worker.js) can serve it too.
import { box, inMosaic, frameTimes, futureFrames, SIZE, FUTURE_MAX_MIN, FUTURE_STEP_MIN, FUTURE_HOURS } from '../src/radar.js';

const WMS = 'https://opengeo.ncep.noaa.gov/geoserver/conus';
const LAYERS = { b: 'conus_bref_qcd', t: 'conus_pcpn_typ' };
const IEM = 'https://mesonet.agron.iastate.edu';
const INIT_RE = /^\d{4}-\d\d-\d\dT\d\d:00:00Z$/;
const RUN_MAX_AGE_MS = 12 * 3600e3;
const UA = 'weski-build';
const TIME_RE = /^\d{4}-\d\d-\d\dT\d\d:\d0:00Z$/;
const MAX_AGE_MS = 3 * 3600e3;
const json = (data, status = 200, maxAge = 0) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store' } });

/** The newest picture time in the service's own list of times. */
export function latestTime(capsXml) {
  // version 1.1.1 lists the times in <Extent>, after an empty <Dimension/>; 1.3.0 inside <Dimension>
  for (const m of capsXml.matchAll(/<(?:Extent|Dimension)[^>]*name="time"[^>]*>([^<]*)/g)) {
    const all = m[1].split(',').map((v) => v.trim()).filter((v) => Number.isFinite(Date.parse(v)));
    if (all.length) return all[all.length - 1];
  }
  return null;
}

/** The picture request for one mountain, layer and time; null when any part is not allowed. */
export function imageUrl(q, now = Date.now()) {
  if (q.l === 'f') return forecastUrl(q, now);
  if (q.l === 'g') return groundUrl(q);
  const layer = LAYERS[q.l], lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100, t = Date.parse(q.t);
  if (!layer || !Number.isFinite(lat) || !Number.isFinite(lon) || !inMosaic(lat, lon)) return null;
  if (!TIME_RE.test(q.t || '') || !Number.isFinite(t) || t > now + 5 * 60e3 || t < now - MAX_AGE_MS) return null;
  return `${WMS}/ows?service=WMS&version=1.1.1&request=GetMap&srs=EPSG:3857&format=image/png&transparent=true&styles=&layers=${layer}&bbox=${box(lat, lon).join(',')}&width=${SIZE}&height=${SIZE}&time=${q.t}`;
}

// The ground under the weather: the US Geological Survey's shaded relief (public domain), the same square as the radar.
const GROUND = 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSShadedReliefOnly/MapServer/export';
export const GROUND_PX = 780;
function groundUrl(q) {
  const lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100;
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !inMosaic(lat, lon)) return null;
  return `${GROUND}?bbox=${box(lat, lon).join(',')}&bboxSR=3857&imageSR=3857&size=${GROUND_PX},${GROUND_PX}&format=jpg&f=image`;
}
function forecastUrl(q, now) {
  const lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100, m = +q.m, init = Date.parse(q.init);
  if (!Number.isFinite(lat) || !Number.isFinite(lon) || !inMosaic(lat, lon)) return null;
  if (!/^\d{4}$/.test(q.m || '') || m % FUTURE_STEP_MIN || m > FUTURE_MAX_MIN) return null;
  if (!INIT_RE.test(q.init || '') || init > now || init < now - RUN_MAX_AGE_MS) return null;
  // `run` is not read by the service: it keeps one model run's pictures apart from the next in our cache
  return `${IEM}/cgi-bin/wms/hrrr/refd.cgi?service=WMS&version=1.1.1&request=GetMap&srs=EPSG:3857&format=image/png&transparent=true&styles=&layers=refd_${q.m}&bbox=${box(lat, lon).join(',')}&width=${SIZE}&height=${SIZE}&run=${q.init}`;
}

const isoHour = (v) => { const t = Date.parse(v); return Number.isFinite(t) ? new Date(t).toISOString().replace(/\.\d+Z$/, 'Z') : null; };
/** Which model run the service holds for one picture minute ('0195'), from its small description file. */
const runOf = (count) => async (m) => isoHour((await (await cached(`${IEM}/data/gis/images/4326/hrrr/refd_${m}.json`, 60, 'json', count)).json()).model_init_utc);

/**
 * The model run to show and its pictures, or null. `runOf(minute)` -> the run the service holds for that picture.
 * The newest run whose pictures already reach the end of the 12 hours the card shows wins: the service fills a run's
 * pictures in order, so when the last one needed names the run, every earlier one does too (each picture is checked
 * again when it is fetched, see guard). One run per answer, never a mix. Falls back to the run of the 18-hour picture,
 * the last of a run to arrive (the rule before #268).
 */
export async function pickRun(runOf, now = Date.now()) {
  const full = (FUTURE_HOURS * 60) / FUTURE_STEP_MIN, fresh = (init) => INIT_RE.test(init || '') && Date.parse(init) <= now && Date.parse(init) > now - RUN_MAX_AGE_MS;
  let init = await runOf('0000').catch(() => null);
  for (let k = 0; k < 3 && fresh(init); k++) {
    const frames = futureFrames(init, now);
    if (frames.length === full && (await runOf(frames.at(-1).m).catch(() => null)) === init) return { init, frames };
    init = isoHour(Date.parse(init) - 3600e3);
  }
  init = await runOf(String(FUTURE_MAX_MIN).padStart(4, '0')).catch(() => null);
  const frames = fresh(init) ? futureFrames(init, now) : [];
  return frames.length ? { init, frames } : null;
}

/** The forecast pictures on offer now, or null when the service does not say which model run it holds. */
async function future(count, now = Date.now()) {
  try { return await pickRun(runOf(count), now); } catch { return null; }
}

async function cached(url, ttl, type, count, guard) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(url);
  const hit = cache && (await cache.match(key));
  if (hit) return hit;
  if (guard && !(await guard())) throw new Error('radar picture belongs to another model run');
  count?.('out:radar');
  const res = await fetch(url, { headers: { 'user-agent': UA }, signal: AbortSignal.timeout(10000) });
  // the service reports a mistake as an XML page with status 200: only keep what it was asked for
  if (!res.ok || !(res.headers.get('content-type') || '').includes(type)) throw new Error(`radar source ${res.status}`);
  const out = new Response(await res.arrayBuffer(), { headers: { 'content-type': res.headers.get('content-type'), 'cache-control': `public, max-age=${ttl}` } });
  if (cache) await cache.put(key, out.clone());
  return out;
}

export async function radarResponse(url, { count } = {}) {
  try {
    if (url.pathname === '/api/radar') {
      const [latest, fut] = await Promise.all([
        cached(`${WMS}/${LAYERS.b}/ows?service=WMS&version=1.1.1&request=GetCapabilities`, 90, 'xml', count).then((r) => r.text()).then(latestTime).catch(() => null),
        future(count),
      ]);
      if (!latest && !fut) return json({ error: 'The radar services gave no picture times' }, 502);
      return json({ latest, times: latest ? frameTimes(latest) : [], future: fut }, 200, 60);
    }
    const target = imageUrl(Object.fromEntries(url.searchParams));
    if (!target) return json({ error: 'Not a radar picture this app shows' }, 400);
    // the ground does not change: a month; a weather picture for one time never changes either, but is soon unused
    const ground = url.searchParams.get('l') === 'g', ttl = ground ? 30 * 86400 : 3600, type = ground ? 'image/jpeg' : 'image/png';
    // the picture service is not asked for a run: it serves whichever it holds for that minute, so a forecast picture
    // is only fetched while that minute still belongs to the run the phone asked for (one run per card, never a mix)
    const q = Object.fromEntries(url.searchParams);
    const guard = q.l === 'f' ? async () => (await runOf(count)(q.m).catch(() => null)) === q.init : null;
    const img = await cached(target, ttl, type, count, guard);
    return new Response(img.body, { headers: { 'content-type': type, 'cache-control': `public, max-age=${ttl}` } });
  } catch {
    return json({ error: 'The radar service did not answer' }, 502);
  }
}
