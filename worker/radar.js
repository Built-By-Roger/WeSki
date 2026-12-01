// Radar pictures for the mountain weather screen (src/radarview.js), from the US National Weather Service's MRMS
// mosaic (public domain, no fee, no key). The phone asks this server, not the weather service: the pictures are kept
// in Cloudflare's cache, so a busy mountain costs the weather service one request per picture, and the phone's
// address never reaches it. See docs/RADAR.md.
//   GET /api/radar                              -> { times: [7 picture times, newest last] }
//   GET /api/radar/img?l=b|t&lat=&lon=&t=<time> -> a 260 px PNG: reflectivity (b) or precipitation type (t)
// Kept free of the other server files so the preview site (tools/preview/worker.js) can serve it too.
import { box, inMosaic, frameTimes, SIZE } from '../src/radar.js';

const WMS = 'https://opengeo.ncep.noaa.gov/geoserver/conus';
const LAYERS = { b: 'conus_bref_qcd', t: 'conus_pcpn_typ' };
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
  const layer = LAYERS[q.l], lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100, t = Date.parse(q.t);
  if (!layer || !Number.isFinite(lat) || !Number.isFinite(lon) || !inMosaic(lat, lon)) return null;
  if (!TIME_RE.test(q.t || '') || !Number.isFinite(t) || t > now + 5 * 60e3 || t < now - MAX_AGE_MS) return null;
  return `${WMS}/ows?service=WMS&version=1.1.1&request=GetMap&srs=EPSG:3857&format=image/png&transparent=true&styles=&layers=${layer}&bbox=${box(lat, lon).join(',')}&width=${SIZE}&height=${SIZE}&time=${q.t}`;
}

async function cached(url, ttl, type, count) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(url);
  const hit = cache && (await cache.match(key));
  if (hit) return hit;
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
      const caps = await (await cached(`${WMS}/${LAYERS.b}/ows?service=WMS&version=1.1.1&request=GetCapabilities`, 90, 'xml', count)).text();
      const latest = latestTime(caps);
      if (!latest) return json({ error: 'The radar service gave no picture times' }, 502);
      return json({ latest, times: frameTimes(latest) }, 200, 60);
    }
    const target = imageUrl(Object.fromEntries(url.searchParams));
    if (!target) return json({ error: 'Not a radar picture this app shows' }, 400);
    const img = await cached(target, 3600, 'image/png', count);
    return new Response(img.body, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } });
  } catch {
    return json({ error: 'The radar service did not answer' }, 502);
  }
}
