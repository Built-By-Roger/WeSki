// Radar pictures for the mountain weather screen (src/radarview.js). The phone asks this server, not the weather
// services: the pictures are kept in Cloudflare's cache, so a busy mountain costs a service one request per picture,
// and the phone's address never reaches it. See docs/RADAR.md.
// Sources (src/radar.js sourceOf() says which serves a mountain):
//   us  live: the US National Weather Service's MRMS mosaic (public domain); forecast: the HRRR model's simulated radar,
//       drawn by the Iowa Environmental Mesonet of Iowa State University (public domain, credit appreciated)
//   ak  live: MRMS's Alaska mosaic; no forecast pictures
//   ca  live: Environment and Climate Change Canada's radar mosaic (rain and snow pictures, every 6 minutes); forecast:
//       its HRDPS model's precipitation rate (2.5 km, hourly), both from MSC GeoMet (Data Services End-use Licence)
//   jp  the Japan Meteorological Agency's radar nowcast and rain forecast map tiles (credit the JMA)
//   eu  the German weather service's (DWD) WMS, CC BY 4.0: its radar composite (Germany, Austria and the eastern Swiss
//       Alps, every 5 minutes) and its ICON-EU model's hourly precipitation (the whole Alps, 78 hours of the newest run)
//   fr  France and western Switzerland: as eu, plus, when the Worker has a Météo-France key, Météo-France's PIAF nowcast
//       (its live radar picture and the next 3 hours, Licence Ouverte 2.0) instead of the German radar: worker/radar_mf.js
//   GET /api/radar                -> the US, as before: { times: [7 picture times, newest last], future: { init, frames: [{ m, time }] } | null }
//   GET /api/radar?src=us|ak|ca|jp|eu|fr -> { src, live: [{ time, q, qt?, qs? }], future: [{ time, q, soft? }], tiles: bool, made: forecast run (ISO) | null,
//        nowcast?: [{ time, q }] (a source's own nowcast: Météo-France), mf?: true (Météo-France's pictures are on) }
//        q (and qt, the snow-or-rain picture; qs, Canada's snow picture) go after /api/radar/img?src=..&lat=&lon=& (or,
//        with tiles, after /api/radar/tile?src=..&z=&x=&y=&)
//   GET /api/radar/img?l=b|t&lat=&lon=&t=<time>   (src=us or none) -> a 260 px PNG: reflectivity (b) or precipitation type (t)
//   GET /api/radar/img?l=f&lat=&lon=&m=<minutes into the run, 4 digits>&init=<run time> -> a US forecast picture
//   GET /api/radar/img?l=g&lat=&lon=              -> the US ground (shaded relief)
//   GET /api/radar/img?src=ak&l=b|t&...           -> Alaska, as the US
//   GET /api/radar/img?src=ca&l=b|s&t=<time>      -> Canada's rain (b) or snow (s) picture; l=f&t=&init= its forecast
//   GET /api/radar/img?src=eu&l=b|f&t=<time>      -> the German radar composite (b) or ICON-EU's hour of rain (f, with &init=<run>)
//   GET /api/radar/img?src=fr&l=p&c=<coverage>&r=<run>&t=<time> -> Météo-France's PIAF for that time, drawn in the US radar's colours
//   GET /api/radar/img?src=fr&l=b|f&...           -> as src=eu
//   GET /api/radar/tile?src=jp&k=n|i|x&b=&v=&z=&x=&y= -> one JMA tile; src=dem&z=&x=&y= -> one terrain tile
// Kept free of the other server files so the preview site (tools/preview/worker.js) can serve it too.
import { mfKey, piafPlan, piafUrl, readTiff, piafPixels, png, MF } from './radar_mf.js';
import { box, inMosaic, inAlaska, inCanada, inJapan, inEurope, frameTimes, futureFrames, liveTimes, SIZE, SOURCES, FUTURE_MAX_MIN, FUTURE_STEP_MIN, FUTURE_HOURS } from '../src/radar.js';
import { hrrrFuture, gridResponse, gridsEnv } from './radar_grids.js'; // #559: HRRR grids from NOAA's open data, made by a scheduled job
import { withAlps, alpsImageResponse, isAlpsInner } from './radar_alps.js';

const NOAA = 'https://opengeo.ncep.noaa.gov/geoserver';
const MRMS = {
  us: { ws: 'conus', b: 'conus_bref_qcd', t: 'conus_pcpn_typ', inside: inMosaic },
  ak: { ws: 'alaska', b: 'alaska_bref_qcd', t: 'alaska_pcpn_typ', inside: inAlaska },
};
const WMS = `${NOAA}/conus`;
const LAYERS = { b: 'conus_bref_qcd', t: 'conus_pcpn_typ' };
const GEOMET = 'https://geo.weather.gc.ca/geomet';
const CA = { b: ['RADAR_1KM_RRAI', 'RADARURPPRECIPR14'], s: ['RADAR_1KM_RSNO', 'RADARURPPRECIPS14'], f: ['HRDPS.CONTINENTAL_RT', 'PRECIPPRTMMH'] };
const DWD = 'https://maps.dwd.de/geoserver/dwd';
const EU = { b: 'Radar_rv_product_1x1km_ger', f: 'Icon-eu_reg00625_fd_sl_TOTPREC01H' };
const EU_RUN_RE = /^\d{4}-\d\d-\d\dT(00|06|12|18):00:00Z$/;
const EU_LIVE_RE = /^\d{4}-\d\d-\d\dT\d\d:\d[05]:00Z$/;
const EU_MODEL_HOURS = 78;
const EU_RUN_MAX_AGE_MS = 36 * 3600e3;
const JMA = 'https://www.jma.go.jp/bosai/jmatile/data';
const DEM = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium';
const IEM = 'https://mesonet.agron.iastate.edu';
const INIT_RE = /^\d{4}-\d\d-\d\dT\d\d:00:00Z$/;
const RUN_MAX_AGE_MS = 12 * 3600e3;
const UA = 'weski-build';
const TIME_RE = /^\d{4}-\d\d-\d\dT\d\d:\d0:00Z$/;
const ANY_TIME_RE = /^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d(\.\d+)?Z$/;
const MAX_AGE_MS = 3 * 3600e3;
const JP_TIME_RE = /^\d{14}$/;
const iso = (t) => new Date(t).toISOString().replace(/\.\d+Z$/, 'Z');
const json = (data, status = 200, maxAge = 0) => new Response(JSON.stringify(data), { status, headers: { 'content-type': 'application/json', 'cache-control': maxAge ? `public, max-age=${maxAge}` : 'no-store' } });

/** The newest picture time in the service's own list of times. */
export function latestTime(capsXml) {
  return allTimes(capsXml).pop() || null;
}

/**
 * Every time a WMS layer offers, oldest first: a list (MRMS) or a "start/end/step" period (GeoMet). With `dim`, that
 * dimension instead of time (GeoMet's reference_time); `def` gives its default value instead.
 */
export function allTimes(capsXml, dim = 'time', def = false) {
  // version 1.1.1 lists the times in <Extent>, after an empty <Dimension/>; 1.3.0 inside <Dimension>
  for (const m of capsXml.matchAll(new RegExp(`<(?:Extent|Dimension)([^>]*)name="${dim}"([^>]*)>([^<]*)`, 'g'))) {
    if (def) { const d = /default="([^"]+)"/.exec(m[1] + m[2]); if (d) return [d[1]]; }
    const text = m[3].trim();
    const period = /^([^/,]+)\/([^/,]+)\/PT(\d+)([MH])$/.exec(text);
    if (period) {
      const a = Date.parse(period[1]), b = Date.parse(period[2]), step = +period[3] * (period[4] === 'H' ? 3600e3 : 60e3), out = [];
      if (!Number.isFinite(a) || !Number.isFinite(b) || !(step > 0)) continue;
      for (let t = a; t <= b && out.length < 2000; t += step) out.push(iso(t));
      return out;
    }
    const all = text.split(',').map((v) => v.trim()).filter((v) => Number.isFinite(Date.parse(v)));
    if (all.length) return all;
  }
  return [];
}

const place = (q, inside) => {
  const lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100;
  return Number.isFinite(lat) && Number.isFinite(lon) && inside(lat, lon) ? { lat, lon } : null;
};
const wms = (base, layer, style, bx, extra) => `${base}?service=WMS&version=1.1.1&request=GetMap&srs=EPSG:3857&format=image/png&transparent=true&styles=${style}&layers=${layer}&bbox=${bx.join(',')}&width=${SIZE}&height=${SIZE}${extra}`;

/** The picture request for one mountain, layer and time; null when any part is not allowed. */
export function imageUrl(q, now = Date.now()) {
  const src = q.src || 'us';
  if (src === 'ca') return canadaUrl(q, now);
  if (src === 'eu' || (src === 'fr' && q.l !== 'p')) return europeUrl(q, now);
  if (!MRMS[src]) return null;
  if (src === 'us' && q.l === 'f') return forecastUrl(q, now);
  if (src === 'us' && q.l === 'g') return groundUrl(q);
  const { ws, inside } = MRMS[src], layer = q.l === 'b' || q.l === 't' ? MRMS[src][q.l] : null, p = place(q, inside), t = Date.parse(q.t);
  if (!layer || !p) return null;
  if (!TIME_RE.test(q.t || '') || !Number.isFinite(t) || t > now + 5 * 60e3 || t < now - MAX_AGE_MS) return null;
  return wms(`${NOAA}/${ws}/ows`, layer, '', box(p.lat, p.lon), `&time=${q.t}`);
}

function canadaUrl(q, now) {
  const p = place(q, inCanada), layer = Object.hasOwn(CA, q.l) ? CA[q.l] : null, t = Date.parse(q.t);
  if (!p || !layer || !ANY_TIME_RE.test(q.t || '') || !Number.isFinite(t)) return null;
  if (q.l !== 'f') {
    if (t > now + 5 * 60e3 || t < now - MAX_AGE_MS) return null;
    return wms(GEOMET, layer[0], layer[1], box(p.lat, p.lon), `&time=${q.t}`);
  }
  const init = Date.parse(q.init);
  if (!/^\d{4}-\d\d-\d\dT\d\d:00:00Z$/.test(q.init || '') || init > now || init < now - 24 * 3600e3) return null;
  if (t < now - 2 * 3600e3 || t > init + 48 * 3600e3) return null;
  return wms(GEOMET, layer[0], layer[1], box(p.lat, p.lon), `&time=${q.t}&dim_reference_time=${q.init}`);
}

function europeUrl(q, now) {
  const p = place(q, inEurope), layer = Object.hasOwn(EU, q.l) ? EU[q.l] : null, t = Date.parse(q.t);
  if (!p || !layer || !Number.isFinite(t)) return null;
  const at = box(p.lat, p.lon), url = (extra) => wms(`${DWD}/wms`, `dwd:${layer}`, '', at, `&time=${q.t}${extra}`);
  if (q.l === 'b') return EU_LIVE_RE.test(q.t || '') && t <= now + 5 * 60e3 && t >= now - MAX_AGE_MS ? url('') : null;
  const init = Date.parse(q.init);
  if (!/^\d{4}-\d\d-\d\dT\d\d:00:00Z$/.test(q.t || '') || !EU_RUN_RE.test(q.init || '') || init > now || init < now - EU_RUN_MAX_AGE_MS) return null;
  if (t <= init || t > init + EU_MODEL_HOURS * 3600e3 || t < now - 2 * 3600e3) return null;
  return url(`&dim_reference_time=${q.init}`);
}

/** One map tile: the JMA's radar and rain forecast, or the terrain under the weather outside the USA. */
export function tileUrl(q, now = Date.now()) {
  const z = +q.z, x = +q.x, y = +q.y, n = 2 ** z;
  if (!Number.isInteger(z) || !Number.isInteger(x) || !Number.isInteger(y) || x < 0 || y < 0 || x >= n || y >= n) return null;
  // the middle of the tile, to keep each source to its own part of the world
  const lon = ((x + 0.5) / n) * 360 - 180, lat = (Math.atan(Math.sinh(Math.PI * (1 - (2 * (y + 0.5)) / n))) * 180) / Math.PI;
  if (q.src === 'dem') return z >= 7 && z <= 9 && (inCanada(lat, lon) || inAlaska(lat, lon) || inJapan(lat, lon) || inEurope(lat, lon)) ? `${DEM}/${z}/${x}/${y}.png` : null;
  if (q.src !== 'jp' || z !== 8 || !inJapan(lat, lon) || !JP_TIME_RE.test(q.b || '') || !JP_TIME_RE.test(q.v || '')) return null;
  const ms = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12), +s.slice(12, 14));
  const b = ms(q.b), v = ms(q.v);
  if (b > now + 5 * 60e3 || b < now - 6 * 3600e3 || v < b - 6 * 3600e3 || v > b + 16 * 3600e3) return null;
  const kind = { n: ['nowc', 'none', 'hrpns'], i: ['rasrf', 'immed', 'rasrf'], x: ['rasrf', 'none', 'rasrf'] }[q.k];
  return kind && Object.hasOwn({ n: 1, i: 1, x: 1 }, q.k) ? `${JMA}/${kind[0]}/${q.b}/${kind[1]}/${q.v}/surf/${kind[2]}/${z}/${x}/${y}.png` : null;
}

// The ground under the weather: the US Geological Survey's shaded relief (public domain), the same square as the radar.
const GROUND = 'https://basemap.nationalmap.gov/arcgis/rest/services/USGSShadedReliefOnly/MapServer/export';
export const GROUND_PX = 780;
function groundUrl(q) {
  const p = place(q, inMosaic);
  return p ? `${GROUND}?bbox=${box(p.lat, p.lon).join(',')}&bboxSR=3857&imageSR=3857&size=${GROUND_PX},${GROUND_PX}&format=jpg&f=image` : null;
}
function forecastUrl(q, now) {
  const p = place(q, inMosaic), m = +q.m, init = Date.parse(q.init);
  if (!p) return null;
  if (!/^\d{4}$/.test(q.m || '') || m % FUTURE_STEP_MIN || m > FUTURE_MAX_MIN) return null;
  if (!INIT_RE.test(q.init || '') || init > now || init < now - RUN_MAX_AGE_MS) return null;
  // `run` is not read by the service: it keeps one model run's pictures apart from the next in our cache
  return `${IEM}/cgi-bin/wms/hrrr/refd.cgi?service=WMS&version=1.1.1&request=GetMap&srs=EPSG:3857&format=image/png&transparent=true&styles=&layers=refd_${q.m}&bbox=${box(p.lat, p.lon).join(',')}&width=${SIZE}&height=${SIZE}&run=${q.init}`;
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
/** The US forecast pictures on offer now, or null. */
async function future(count, now = Date.now()) {
  try { return await pickRun(runOf(count), now); } catch { return null; }
}


const caps = (url, count) => cached(url, 90, 'xml', count).then((r) => r.text());

/** Canada: the last 40 minutes of radar and the newest HRDPS run's next hours. */
export function canadaPlan(radarCaps, modelCaps, now = Date.now()) {
  const live = liveTimes(allTimes(radarCaps), 18).map((time) => ({ time, q: `l=b&t=${time}`, qs: `l=s&t=${time}` }));
  const init = allTimes(modelCaps, 'reference_time', true)[0], valid = new Set(allTimes(modelCaps));
  const future = [];
  let made = null;
  const initMs = Date.parse(init);
  if (Number.isFinite(initMs) && INIT_RE.test(iso(initMs))) {
    const run = iso(initMs), first = Math.ceil((now + 5 * 60e3) / 3600e3) * 3600e3;
    for (let k = 0; k < SOURCES.ca.hours; k++) {
      const time = iso(first + k * 3600e3);
      if (valid.has(time)) future.push({ time, q: `l=f&t=${time}&init=${run}`, soft: true });
    }
    if (future.length) made = run;
  }
  return { live, future, made };
}

/**
 * Japan, from the JMA's lists of times: the last 40 minutes of radar, the nowcast's next hour (every 15 minutes), then the
 * rain forecast hour by hour: the newest quick run for hours 1 to 6, the newest full run after that, to 15 hours.
 */
export function japanPlan(n1, n2, rasrf, now = Date.now()) {
  const ms = (s) => Date.UTC(+s.slice(0, 4), +s.slice(4, 6) - 1, +s.slice(6, 8), +s.slice(8, 10), +s.slice(10, 12), +s.slice(12, 14));
  const ok = (r) => r && JP_TIME_RE.test(r.basetime || '') && JP_TIME_RE.test(r.validtime || '');
  const rows = (x) => (Array.isArray(x) ? x : []);
  const byTime = new Map(rows(n1).filter(ok).map((r) => [iso(ms(r.validtime)), r]));
  const live = liveTimes([...byTime.keys()], 20).map((time) => { const r = byTime.get(time); return { time, q: `k=n&b=${r.basetime}&v=${r.validtime}` }; });
  const future = [];
  let made = '';   // the newest forecast run the pictures come from (the nowcast counts too)
  let last = live.length ? Date.parse(live[live.length - 1].time) : now;
  const add = (r, k, soft) => {   // soft: the size of the forecast's squares in km, to blend them
    const t = ms(r.validtime);
    if (t <= last + 10 * 60e3 || t < now || t > now + SOURCES.jp.hours * 3600e3 + 10 * 60e3) return;
    future.push({ time: iso(t), q: `k=${k}&b=${r.basetime}&v=${r.validtime}`, ...(soft ? { soft } : {}) });
    if (r.basetime > made) made = r.basetime;
    last = t;
  };
  const sorted = (list) => list.filter(ok).sort((a, b) => ms(a.validtime) - ms(b.validtime));
  for (const r of sorted(rows(n2))) if (ms(r.validtime) % (15 * 60e3) === 0) add(r, 'n');
  const runs = (member) => {
    const found = rows(rasrf).filter((r) => ok(r) && r.member === member && (r.elements || []).includes('rasrf') && r.validtime !== r.basetime);
    const newest = found.reduce((a, r) => (r.basetime > a ? r.basetime : a), '');
    return sorted(found.filter((r) => r.basetime === newest));
  };
  for (const r of runs('immed')) add(r, 'i');
  for (const r of runs('none')) add(r, 'x', 5);   // hours 7 to 15 come in 5 km squares
  return { live, future, made: made ? iso(ms(made)) : null };
}

/**
 * The Alps: the last 40 minutes of the German radar composite (its default reference time is the newest analysis; later
 * times are its own 2-hour forecast, which is not used) and one ICON-EU run's hourly pictures from now on. The newest run
 * the service lists may still be filling in, so it is used only when `hasPicture(run, time)` finds the last hour the card
 * needs; otherwise the run before it. Every picture offered is one the picture route accepts at the same `now`.
 */
export async function europePlan(radarCaps, modelCaps, now = Date.now(), hasPicture = async () => true) {
  const newestMs = Date.parse(allTimes(radarCaps, 'REFERENCE_TIME', true)[0]);
  const liveOk = (t) => t <= now + 5 * 60e3 && t >= now - MAX_AGE_MS;
  const live = Number.isFinite(newestMs) ? [2, 1, 0].map((k) => newestMs - k * 20 * 60e3).filter(liveOk).map((t) => iso(t)).map((time) => ({ time, q: `l=b&t=${time}` })) : [];
  const valid = new Set(allTimes(modelCaps));
  const first = Math.ceil((now + 5 * 60e3) / 3600e3) * 3600e3;
  const runs = allTimes(modelCaps, 'REFERENCE_TIME').filter((r) => EU_RUN_RE.test(iso(Date.parse(r))) && Date.parse(r) <= now && Date.parse(r) >= now - EU_RUN_MAX_AGE_MS).map(iso).slice(-2).reverse();
  for (const init of runs) {
    const initMs = Date.parse(init), future = [];
    for (let k = 0; k < SOURCES.eu.hours; k++) {
      const time = iso(first + k * 3600e3);
      if (valid.has(time) && Date.parse(time) > initMs && Date.parse(time) <= initMs + EU_MODEL_HOURS * 3600e3) future.push({ time, q: `l=f&t=${time}&init=${init}`, soft: 6 });
    }
    if (future.length && (await hasPicture(init, future.at(-1).time).catch(() => false))) return { live, future, made: init };
  }
  return { live, future: [], made: null };
}

async function plan(src, count, now = Date.now(), key = '') {
  if (src === 'fr') {
    // exactly the Alps' plan; with a Météo-France key, its live picture and nowcast instead of the German radar
    const eu = await plan('eu', count, now);
    if (!key) return eu;
    const mf = await cached(`${MF}/GetCapabilities?service=WCS&version=2.0.1&language=eng`, 120, 'xml', count, null, null, { apikey: key })
      .then((r) => r.text()).then((x) => piafPlan(x, now)).catch(() => null);
    return mf && mf.live.length ? { ...eu, live: mf.live, nowcast: mf.nowcast, mf: true } : eu;
  }
  if (src === 'us' || src === 'ak') {
    const { ws, b } = MRMS[src];
    const [latest, fut] = await Promise.all([
      caps(`${NOAA}/${ws}/${b}/ows?service=WMS&version=1.1.1&request=GetCapabilities`, count).then(latestTime).catch(() => null),
      src === 'us' ? future(count, now) : null,
    ]);
    const times = latest ? frameTimes(latest).filter((_, k, a) => (a.length - 1 - k) % 2 === 0).slice(-3) : [];
    // #559: the same model straight from NOAA when that run is newer than the Mesonet's (worker/radar_grids.js)
    const own = src === 'us' ? await hrrrFuture(gridsEnv(), fut?.frames?.length ? fut.init : null, now) : null;
    return {
      live: times.map((time) => ({ time, q: `l=b&t=${time}`, qt: `l=t&t=${times[times.length - 1]}` })),
      future: own ? own.frames.map((f) => ({ time: f.time, q: f.q, soft: true }))
        : (fut?.frames || []).map((f) => ({ time: f.time, q: `l=f&m=${f.m}&init=${fut.init}`, soft: true })),
      made: own ? own.init : fut?.frames?.length ? fut.init : null,
    };
  }
  if (src === 'ca') {
    const [radar, model] = await Promise.all([
      caps(`${GEOMET}?service=WMS&version=1.3.0&request=GetCapabilities&layer=${CA.b[0]}`, count).catch(() => ''),
      caps(`${GEOMET}?service=WMS&version=1.3.0&request=GetCapabilities&layer=${CA.f[0]}`, count).catch(() => ''),
    ]);
    return canadaPlan(radar, model, now);
  }
  if (src === 'eu') {
    const dwd = (layer) => caps(`${DWD}/${layer}/ows?service=WMS&version=1.3.0&request=GetCapabilities`, count).catch(() => '');
    const [radar, model] = await Promise.all([dwd(EU.b), dwd(EU.f)]);
    const probe = (init, time) => {
      const target = imageUrl({ src: 'eu', l: 'f', lat: 47.15, lon: 10.21, t: time, init }, now);
      return target ? cached(target, 3600, 'image/png', count).then(() => true) : Promise.resolve(false);
    };
    return europePlan(radar, model, now, probe);
  }
  const list = (name) => cached(`${JMA}/${name}`, 60, 'json', count).then((r) => r.json()).catch(() => null);
  const [n1, n2, rasrf] = await Promise.all([list('nowc/targetTimes_N1.json'), list('nowc/targetTimes_N2.json'), list('rasrf/targetTimes.json')]);
  return { ...japanPlan(n1, n2, rasrf, now), tiles: true };
}

/**
 * Ask a radar service. Now and then one leaves a request hanging while the next is answered at once, so after
 * AGAIN_MS it is asked a second time and the first answer counts.
 */
const AGAIN_MS = 2500;
async function ask(url, headers, count, twice) {
  const stops = [], once = () => {
    const stop = new AbortController(), n = stops.push(stop) - 1;
    count?.('out:radar');
    return fetch(url, { headers, signal: AbortSignal.any([stop.signal, AbortSignal.timeout(10000)]) }).then((res) => ({ res, n }));
  };
  if (!twice) return (await once()).res;
  let timer;
  const again = new Promise((ok) => { timer = setTimeout(ok, AGAIN_MS); }).then(once);
  const { res, n } = await Promise.any([once(), again]).finally(() => clearTimeout(timer));
  stops.forEach((stop, i) => { if (i !== n) stop.abort(); });
  return res;
}

async function cached(url, ttl, type, count, guard, allow, headers = {}) {
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(url);
  const hit = cache && (await cache.match(key));
  if (hit) return hit;
  if (allow && !(await allow())) throw Object.assign(new Error('radar budget used up'), { status: 429 });
  if (guard && !(await guard())) throw new Error('radar picture belongs to another model run');
  const res = await ask(url, { 'user-agent': UA, ...headers }, count, !allow);   // a counted budget (Météo-France): asked once
  // the services report a mistake as an XML page with status 200: only keep what they were asked for
  if (!res.ok || !(res.headers.get('content-type') || '').includes(type)) throw Object.assign(new Error(`radar source ${res.status}`), { status: res.status });
  const out = new Response(await res.arrayBuffer(), { headers: { 'content-type': res.headers.get('content-type'), 'cache-control': `public, max-age=${ttl}` } });
  if (cache) await cache.put(key, out.clone());
  return out;
}

/**
 * Météo-France's picture for one mountain and time: the coverage (a small GeoTIFF) read and drawn here, the PNG kept in
 * Cloudflare's cache for an hour under the coverage's address, so a mountain costs Météo-France one request per picture.
 */
async function piafImage(q, key, count, allow) {
  const target = piafUrl(q);
  if (!target) return null;
  const cache = typeof caches !== 'undefined' ? caches.default : null, ckey = new Request(`${target}&as=png260`);
  const hit = cache && (await cache.match(ckey));
  if (hit) return hit;
  const tif = await cached(target, 60, 'tif', count, null, allow, { apikey: key });
  const lat = Math.round(+q.lat * 100) / 100, lon = Math.round(+q.lon * 100) / 100;
  const bytes = await png(piafPixels(await readTiff(await tif.arrayBuffer()), q.c, lat, lon), SIZE, SIZE);
  const out = new Response(bytes, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } });
  if (cache) await cache.put(ckey, out.clone());
  return out;
}

export async function radarResponse(url, { count, allow, env } = {}) {
  const key = mfKey(env);
  try {
    const q = Object.fromEntries(url.searchParams);
    gridsEnv(arguments[1]?.env ?? null); // #559: the bucket the HRRR grids are read from ({ env } beside count and allow)
    // the Swiss and Austrian mountains' own radar from R2 (#561, worker/radar_alps.js): GET /api/radar?src=eu also answers
    // `alps`; GET /api/radar/img?src=eu&l=a&k=ms|gs&t=&r= is one of its pictures (MeteoSwiss's radar, Austria's nowcast)
    const alpsEnv = arguments[1]?.env;   // the Worker's bindings (R2), from the options
    if (/^(eu|fr)$/.test(q.src || '') && url.pathname === '/api/radar' && !isAlpsInner(url)) return await withAlps(url, alpsEnv, (u) => radarResponse(u, arguments[1]));
    if (/^(eu|fr)$/.test(q.src || '') && url.pathname === '/api/radar/img' && q.l === 'a') return await alpsImageResponse(q, alpsEnv, allow);

    if (url.pathname === '/api/radar') {
      if (q.src) {
        if (!Object.hasOwn(SOURCES, q.src)) return json({ error: 'No radar for that place' }, 400);
        const out = await plan(q.src, count, Date.now(), key);
        if (!out.live.length && !out.future.length) return json({ error: 'The radar services gave no picture times' }, 502);
        return json({ src: q.src, tiles: !!out.tiles, live: out.live, future: out.future, made: out.made || null, ...(out.mf ? { nowcast: out.nowcast, mf: true } : {}) }, 200, 60);
      }
      const [latest, fut] = await Promise.all([
        caps(`${WMS}/${LAYERS.b}/ows?service=WMS&version=1.1.1&request=GetCapabilities`, count).then(latestTime).catch(() => null),
        future(count),
      ]);
      if (!latest && !fut) return json({ error: 'The radar services gave no picture times' }, 502);
      return json({ latest, times: latest ? frameTimes(latest) : [], future: fut }, 200, 60);
    }
    if (url.pathname === '/api/radar/img' && q.src === 'fr' && q.l === 'p') {
      const img = key ? await piafImage(q, key, count, allow) : null;
      if (!img) return json({ error: 'Not a radar picture this app shows' }, 400);
      return new Response(img.body, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } });
    }
    const tile = url.pathname === '/api/radar/tile';
    if (!tile && q.l === 'h' && (!q.src || q.src === 'us')) {   // #559: a picture cut from a grid in R2
      const res = await gridResponse(gridsEnv(), q);
      return res ? new Response(res.body, { headers: { 'content-type': 'image/png', 'cache-control': 'public, max-age=3600' } }) : json({ error: 'Not a radar picture this app shows' }, 400);
    }
    const target = tile ? tileUrl(q) : imageUrl(q);
    if (!target) return json({ error: 'Not a radar picture this app shows' }, 400);
    // the ground does not change: a month; a weather picture for one time never changes either, but is soon unused
    const ground = q.l === 'g' || q.src === 'dem', ttl = ground ? 30 * 86400 : 3600, type = q.l === 'g' ? 'image/jpeg' : 'image/png';
    // the US picture service is not asked for a run: it serves whichever it holds for that minute, so a forecast picture
    // is only fetched while that minute still belongs to the run the phone asked for (one run per card, never a mix)
    const guard = q.l === 'f' && (!q.src || q.src === 'us') ? async () => (await runOf(count)(q.m).catch(() => null)) === q.init : null;
    const img = await cached(target, ttl, type, count, guard, allow);
    return new Response(img.body, { headers: { 'content-type': type, 'cache-control': `public, max-age=${ttl}` } });
  } catch (e) {
    if (e?.status === 429) return json({ error: 'too_many' }, 429);
    // the JMA has no tile where its forecast does not reach (open sea): the phone draws that square empty
    if (e?.status === 404 && url.pathname === '/api/radar/tile') return json({ error: 'No picture here' }, 404, 600);
    return json({ error: 'The radar service did not answer' }, 502);
  }
}
