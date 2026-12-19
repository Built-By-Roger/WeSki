// Measured weather from outside sources, asked per place (issue #555). Shared rules for every adapter in worker/obs/.
//
// THE CONTRACT. An adapter is a plain object:
//
//   {
//     id: 'snotel',                       // short, lowercase; becomes the row's `src` and part of a station key
//     label: 'USDA NRCS SNOTEL',          // who measured it, as the credits page and the screens name it
//     covers: (lat, lon) => boolean,      // a rough box: false means the adapter is never asked for that place
//     provides: { hourly: true, depth: true },
//     window: { maxKm: 30, maxGapM: 400 },// how far and how much higher or lower a station may be (pickStation)
//     gridded: false,                     // true for an analysis that answers for any point (no station list)
//     needsSecret: null,                  // or the name of the Worker secret it needs; without it the adapter is off
//     async listStations(fetchText) => [{ id, name, lat, lon, alt, hourly: boolean, depth: boolean }],
//                                         // Node only (tools/build_obs_stations.mjs), never in the Worker
//     async hourly(station, site, now, io) => rows,       // the measured hours of the last HISTORY_HOURS, oldest first
//     async depth(station, now, io) => { cm, at, change24h } | null,
//   }
//
// `io` is { json(url, ttlSeconds, headers), text(url, ttlSeconds, headers), env }: cachedJson and cachedText from
// worker/weather-util.js in the Worker (Cloudflare's cache, User-Agent weski-build), a stub in the tests.
// `site` is { lat, lon, alt } of the resort's summit or base; `station` is one entry of listStations (for a gridded
// adapter, the site itself with alt = the analysis grid's height when the source says it, else the site's).
//
// A measured row is one hour, keyed by its UTC start, covering [ms, ms + 1 h):
//   { ms, t, feels, snow, rain, wind, gust, vis, code, depth, src, model, issued, km, gap }
// - t: °C corrected from the station's height to the site's (LAPSE, 0.65 °C per 100 m), feels from it and the wind.
// - snow: cm of new snow in that hour, rain: mm, or null when the station did not measure precipitation that hour.
//   Never 0 for "not measured". Liquid precipitation becomes snow at 10:1 when the station's temperature is 0 °C or
//   colder (the rule the NWS stations, MET Norway and the bulk models use); a source that measures new snow directly
//   (snow depth gained in the hour) gives that instead and says so in its notes.
// - wind, gust: m/s; vis: m; code: a WMO code only when the station reports present weather, else null.
// - depth: snow depth on the ground at the end of the hour (cm), or null.
// - src: the adapter id. model: `obs:<station id>`. issued: when the newest measurement in the hour was taken.
// - km, gap: how far the station is from the site and how much higher (+) or lower (−) it stands, in metres.
// Nothing is filled in: a field the source did not give stays null, and the Worker overlays what is there on the
// forecast hour it replaces (worker/obs/index.js). An hour with no field measured is left out.

import { LAPSE, windChill } from '../weather-util.js';

export const HOUR = 3600e3;
export const HISTORY_HOURS = 96;

export function distanceKm(a, b) {
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad, dLon = (b.lon - a.lon) * rad;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLon / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/**
 * The best station for a site: within `maxKm` and `maxGapM` of its height; distance plus 1 km per `mPerKm` metres of
 * height gap decides (the rule of worker/observations.js). `want` is 'hourly' or 'depth'.
 */
export function pickStation(stations, site, { maxKm = 25, maxGapM = 300, mPerKm = 50, want = 'hourly' } = {}) {
  let best = null;
  for (const s of stations ?? []) {
    if (want && !s[want]) continue;
    if (![s.lat, s.lon, s.alt].every(Number.isFinite)) continue;
    const km = distanceKm(site, s), gap = s.alt - site.alt;
    if (km > maxKm || Math.abs(gap) > maxGapM) continue;
    const cost = km + Math.abs(gap) / mPerKm;
    if (!best || cost < best.cost) best = { ...s, km: Math.round(km * 10) / 10, gap: Math.round(gap), cost };
  }
  return best;
}

/** °C measured at `fromAlt` corrected to `toAlt`. */
export const toHeight = (t, fromAlt, toAlt) => (t == null || !Number.isFinite(fromAlt) || !Number.isFinite(toAlt) ? t : t + (fromAlt - toAlt) * LAPSE);

/** Liquid precipitation (mm) in an hour split into snow (cm, 10:1) and rain (mm) by the station's own temperature. */
export function splitPrecip(mm, tStation) {
  if (mm == null || !Number.isFinite(mm)) return { snow: null, rain: null };
  const v = Math.max(0, mm);
  if (tStation != null && tStation <= 0) return { snow: v, rain: 0 };
  return { snow: 0, rain: v };
}

const r1 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 10) / 10);
const r2 = (x) => (x == null || !Number.isFinite(x) ? null : Math.round(x * 100) / 100);

/** One measured row in the contract's shape; fields not given are null. Returns null when nothing was measured. */
export function measuredRow({ ms, t = null, snow = null, rain = null, wind = null, gust = null, vis = null, code = null, depth = null, issued = null }, src, station, site) {
  const tSite = toHeight(t, station.alt, site.alt);
  if ([tSite, snow, rain, wind, gust, vis, depth].every((x) => x == null || !Number.isFinite(x))) return null;
  return {
    ms, t: r1(tSite), feels: tSite == null ? null : r1(wind == null ? tSite : windChill(tSite, wind)),
    snow: r2(snow), rain: r2(rain), wind: r1(wind), gust: gust == null ? null : r1(Math.max(gust, wind ?? 0)), vis: vis == null ? null : Math.round(vis),
    code, depth: r1(depth), src, model: `obs:${station.id}`, issued: issued ?? ms + HOUR,
    km: station.km ?? null, gap: station.gap ?? null,
  };
}

/** Hour start (UTC ms) of a timestamp. */
export const hourOf = (ms) => Math.floor(ms / HOUR) * HOUR;

/** The hours a history covers as of `now`: [now − HISTORY_HOURS h, last completed hour]. */
export const historyWindow = (now) => ({ from: hourOf(now) - HISTORY_HOURS * HOUR, to: hourOf(now) - HOUR });
