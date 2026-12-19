// Météo-France's API portal: measured hours and snow depth from France's ground stations (issue #555).
//
// Off unless the Worker secret METEOFRANCE_API_KEY exists: without it hourly() returns [] and depth() null, and no
// request is made. The key is an API key of an application on https://portail-api.meteofrance.fr subscribed to the API
// "DonneesPubliquesPaquetObservation" (Package Observations, free); it goes in the `apikey` header (the gateway's own
// answer without credentials names `apikey: API_KEY`).
//
// Endpoint: https://public-api.meteofrance.fr/public/DPPaquetObs/v2/paquet/horaire?id-departement=<n>&format=json, the
// last 24 hours of every station of one département (OpenAPI file from the portal; user guide "API Paquet
// Observations", 7 June 2024). The single-station API (DPObs /station/horaire) answers one hour per request, so it
// cannot fill a history within the Worker's request budget; the package answers the whole day in one request, and all
// resorts of a département share it in the cache. Retention is 24 h: of the 96 h history only the last 24 h can come
// from here. Updated hourly at the round hour + 10 min. Rate limit: 100 requests per minute per application (portal
// throttling policy "100ReqPerMin"). TTL 1 h (the URL has no date). Requests: 1 per hourly() call; depth() asks the
// same URL, a cache hit in the Worker.
//
// Licence: Licence Ouverte / Open Licence 2.0 (Etalab), commercial reuse allowed, read in the API's own licence on the
// portal (document "licence_fr" of DonneesPubliquesPaquetObservation): reusers must state that the data come from
// Météo-France ("mentionner que les Données proviennent Météo-France", e.g. "Source : Météo-France") and the date of
// the data's last update, and must not alter the data or distort their meaning.
//
// Fields, from "Descriptif technique des données d'Observations du réseau sol de France", hourly parameters
// (https://www.data.gouv.fr/datasets/informations-sur-les-stations-metadonnees, version of 30 June 2026). An
// unavailable parameter is null in the answer; nothing is filled in here.
// - t: `t`, air temperature under shelter in KELVIN, − 273.15 → °C, then corrected to the site's height (measuredRow).
// - snow, rain: `rr1`, precipitation in the hour (mm), split by splitPrecip at the station's own temperature; null
//   when rr1 is null.
// - wind: `ff`, the 10-minute mean wind at 10 m (m/s) at the end of the hour; gust: `raf`, the highest gust in the hour
//   (m/s). `fxy` (highest 10-minute mean in the hour) is not a gust and is not used in its place.
// - vis: `vv` (m). depth: `sss`, total snow depth in METRES, × 100 → cm. code: null (no present weather in this list).
// Time stamps: `validity_time` is when the sensor measured (UTC). Hourly values are stamped at the end of their hour
// (Météo-France's convention: rr1 and raf at HH cover HH−1 to HH; the real-time description does not spell this out),
// so a record stamped T goes into the row whose hour starts at T − 1 h; t, ff, vv and sss are the readings at T.
//
// listStations works without the key: the public station list (CSV, Licence Ouverte, on data.gouv.fr). Which of them
// measure snow depth is only known from the data: with the key it also reads the package of each département that has
// a station at 1000 m or higher (about 30 requests, one after another with a 0.7 s pause: under 100 per minute) and marks `depth` where
// sss was given and `hourly` where t, rr1 or ff was. Without the key every station has hourly: true, depth: false.

import { HOUR, historyWindow, measuredRow, splitPrecip } from './common.js';

const API = 'https://public-api.meteofrance.fr/public/DPPaquetObs/v2';
const STATION_LIST = 'https://www.data.gouv.fr/api/1/datasets/r/4250e317-1176-425d-880c-ebe9205efc89';
const SECRET = 'METEOFRANCE_API_KEY';
const TTL = 3600;
const KELVIN = 273.15;

const secretOf = (io) => {
  const v = io?.env?.[SECRET];
  return typeof v === 'string' && v.trim() ? v.trim() : null;
};
const num = (v) => (v == null || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

/** The département number of a mainland or Corsican station id (DDCCCNNN; Corsica's ids start with 20). */
export const departementOf = (id) => (/^\d{8}$/.test(id) && !/^9[78]/.test(id) ? parseInt(id.slice(0, 2), 10) : null);

export const packageUrl = (dep) => `${API}/paquet/horaire?id-departement=${dep}&format=json`;

/** The records of a package answer (JSON list, or GeoJSON features), each with its station id and time. */
function records(body) {
  const list = Array.isArray(body) ? body : body?.features ?? body?.data ?? [];
  return list.map((x) => x?.properties ?? x).filter((p) => p && typeof p === 'object');
}

/** One station's hours from a package: hour start (ms) → { t (°C), mm, wind, gust, vis, depth (cm), at }. */
export function stationHours(body, stationId) {
  const hours = new Map();
  for (const p of records(body)) {
    if (String(p.geo_id_insee) !== stationId) continue;
    const at = Date.parse(p.validity_time);
    if (!Number.isFinite(at) || at % HOUR !== 0) continue;
    const k = num(p.t), mm = num(p.rr1), sss = num(p.sss);
    hours.set(at - HOUR, {
      t: k == null ? null : k - KELVIN,
      mm: mm == null || mm < 0 ? null : mm,
      wind: num(p.ff), gust: num(p.raf), vis: num(p.vv),
      depth: sss == null || sss < 0 ? null : sss * 100,
      at,
    });
  }
  return hours;
}

async function fetchPackage(station, io) {
  const key = secretOf(io);
  const dep = departementOf(station?.id);
  if (!key || dep == null) return null;
  return io.json(packageUrl(dep), TTL, { apikey: key });
}

function parseStationCsv(text) {
  const lines = String(text || '').split(/\r?\n/).filter((l) => l.trim());
  const head = (lines.shift() || '').split(';').map((h) => h.trim().toLowerCase());
  const col = (name) => head.indexOf(name);
  const [iId, iName, iLat, iLon, iAlt] = ['id_station', 'nom_usuel', 'latitude', 'longitude', 'altitude'].map(col);
  if ([iId, iLat, iLon, iAlt].some((i) => i < 0)) return [];
  const out = [];
  for (const l of lines) {
    const c = l.split(';');
    const id = (c[iId] || '').trim();
    const lat = num(c[iLat]), lon = num(c[iLon]), alt = num(c[iAlt]);
    if (departementOf(id) == null || [lat, lon, alt].some((x) => x == null)) continue;
    out.push({ id, name: (c[iName] || id).trim(), lat, lon, alt, hourly: true, depth: false });
  }
  return out;
}

export const meteofrance = {
  id: 'meteofrance',
  label: 'Météo-France',
  covers: (lat, lon) => lat >= 41.3 && lat <= 51.2 && lon >= -5.2 && lon <= 9.6,
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 1, depth: 1 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 25, maxGapM: 400 },
  gridded: false,
  needsSecret: SECRET,

  /** Node only. `io` is { text(url, ttl, headers), json(url, ttl, headers), env } (or a bare fetchText function). */
  async listStations(io) {
    const fetchText = typeof io === 'function' ? io : io?.text;
    if (typeof fetchText !== 'function') return [];
    const stations = parseStationCsv(await fetchText(STATION_LIST, 86400, {})).filter((s) => meteofrance.covers(s.lat, s.lon));
    const key = typeof io === 'function' ? null : secretOf(io);
    if (!key || typeof io.json !== 'function') return stations;
    const deps = [...new Set(stations.filter((s) => s.alt >= 1000).map((s) => departementOf(s.id)))].sort((a, b) => a - b);
    const seen = new Map();
    for (const [i, dep] of deps.entries()) {
      if (i) await new Promise((r) => setTimeout(r, io.pauseMs ?? 700));
      const body = await io.json(packageUrl(dep), TTL, { apikey: key });
      for (const p of records(body)) {
        const id = String(p.geo_id_insee);
        const s = seen.get(id) ?? { hourly: false, depth: false };
        if ([p.t, p.rr1, p.ff].some((v) => num(v) != null)) s.hourly = true;
        if (num(p.sss) != null) s.depth = true;
        seen.set(id, s);
      }
    }
    const read = new Set(deps);
    return stations.map((s) => (read.has(departementOf(s.id)) ? { ...s, ...(seen.get(s.id) ?? { hourly: false, depth: false }) } : s));
  },

  async hourly(station, site, now, io) {
    const body = await fetchPackage(station, io);
    if (!body) return [];
    const { from, to } = historyWindow(now);
    const rows = [];
    for (const [ms, h] of [...stationHours(body, station.id)].sort((a, b) => a[0] - b[0])) {
      if (ms < from || ms > to) continue;
      const { snow, rain } = splitPrecip(h.mm, h.t);
      const row = measuredRow({ ms, t: h.t, snow, rain, wind: h.wind, gust: h.gust, vis: h.vis, depth: h.depth, issued: h.at }, 'meteofrance', station, site);
      if (row) rows.push(row);
    }
    return rows;
  },

  /** The newest snow depth of the last 24 h, and its change from the reading exactly 24 h before it (else null). */
  async depth(station, now, io) {
    const body = await fetchPackage(station, io);
    if (!body) return null;
    const byEnd = new Map();
    for (const h of stationHours(body, station.id).values()) if (h.depth != null && h.at <= now) byEnd.set(h.at, h.depth);
    if (!byEnd.size) return null;
    const at = Math.max(...byEnd.keys());
    const cm = byEnd.get(at);
    const before = byEnd.get(at - 24 * HOUR);
    return { cm, at, change24h: before == null ? null : Math.round((cm - before) * 10) / 10 };
  },
};
