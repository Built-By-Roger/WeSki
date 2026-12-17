// MET Norway's Frost API: measured hours and snow depth from Norway's weather stations (issue #555).
//
// Off unless the Worker secret FROST_CLIENT_ID exists: without it hourly() returns [], depth() null and
// listStations() [], and no request is made. A client ID is free (https://frost.met.no/auth/requestCredentials.html).
// Auth (https://frost.met.no/authentication.html): HTTP basic, the client ID as user name and an empty password.
//
// Licence: Norwegian Licence for Open Government Data (NLOD) 2.0 and Creative Commons BY 4.0; credit MET Norway as the
// source, e.g. "Based on data from MET Norway" (https://www.met.no/en/free-meteorological-data/Licensing-and-crediting,
// linked from https://frost.met.no/termsofuse2.html). Terms of use: honour the cache headers, under 1 request per second.
//
// Requests: one per hourly() call (/observations/v0.jsonld for the whole history window, all five elements in one
// go); depth() asks the same URL, so in the Worker it is a cache hit. The URL changes once an hour; TTL 15 min, so an
// hour's late values (stations report a few minutes after the hour) are picked up. listStations: 3 requests.
//
// Time stamps: for series with a time resolution under one day, Frost's referenceTime IS the observation time
// (https://frost.met.no/concepts2.html, "Case 1"). An hourly value stamped T describes the hour ending at T:
// sum(precipitation_amount PT1H) and max(wind_speed_of_gust PT1H) cover [T − 1 h, T); air_temperature, wind_speed (the
// 10-minute mean before T) and surface_snow_thickness are read at T. So every value stamped T goes into the row whose
// hour starts at T − 1 h (the contract's depth is "at the end of the hour"). A daily snow depth (P1D, offset PT6H at
// manual stations) is read at referenceTime + timeOffset (Case 2) and goes into the row of the hour ending then.
//
// Fields (nothing filled in; a value Frost did not give stays null):
// - t: air_temperature (°C, 2 m) at the end of the hour, corrected to the site's height by measuredRow.
// - snow, rain: sum(precipitation_amount PT1H) (mm) split by splitPrecip at the station's own temperature of that row;
//   both null when the hour has no precipitation value (also when the temperature is missing the amount is still split:
//   splitPrecip counts it as rain, its rule).
// - wind: wind_speed (m/s, 10 m); gust: max(wind_speed_of_gust PT1H) (m/s).
// - depth: surface_snow_thickness (cm). Frost's coded values (https://frost.met.no/dataclarifications.html): 0 = under
//   0.5 cm and −1 = no snow or partial cover both become 0 cm; −3 (not possible to measure) and other negatives null.
// - vis, code: Frost has no hourly visibility or present weather for these stations here: null.
// Quality: values with qualityCode 1 (possibly interpolated), 5, 6 (model data) or 7 (erroneous) are dropped
// (dataclarifications.html, "Quality code"); 0, 2, 3, 4 and values without a code are kept.

import { HOUR, historyWindow, measuredRow, splitPrecip } from './common.js';

const BASE = 'https://frost.met.no';
const SECRET = 'FROST_CLIENT_ID';
const TTL = 900;
const BAD_QUALITY = new Set([1, 5, 6, 7]);
const EL = {
  t: 'air_temperature',
  mm: 'sum(precipitation_amount PT1H)',
  wind: 'wind_speed',
  gust: 'max(wind_speed_of_gust PT1H)',
  depth: 'surface_snow_thickness',
};
const DURATION = /^P(?:(\d+)D)?(?:T(?:(\d+)H)?(?:(\d+)M)?)?$/;

const secretOf = (io) => {
  const v = io?.env?.[SECRET];
  return typeof v === 'string' && v.trim() ? v.trim() : null;
};
const authHeaders = (id) => ({ authorization: `Basic ${btoa(`${id}:`)}` });
const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');

function durationMs(s) {
  const m = DURATION.exec(s || '');
  if (!m) return null;
  return ((+(m[1] || 0) * 24 + +(m[2] || 0)) * 60 + +(m[3] || 0)) * 60e3;
}

/** The observations URL for the history window as of `now` (stamps T from the first row's end to the last row's end). */
export function observationsUrl(stationId, now) {
  const { from, to } = historyWindow(now);
  const q = new URLSearchParams({
    sources: stationId,
    referencetime: `${iso(from + HOUR)}/${iso(to + 2 * HOUR)}`, // Frost intervals are [t0, t1)
    elements: Object.values(EL).join(','),
    timeresolutions: 'PT1H,P1D',
    timeoffsets: 'default',
    levels: 'default',
  });
  return `${BASE}/observations/v0.jsonld?${q.toString().replace(/\+/g, '%20')}`;
}

async function fetchObservations(station, now, io) {
  const id = secretOf(io);
  if (!id) return null;
  try {
    return await io.json(observationsUrl(station.id, now), TTL, authHeaders(id));
  } catch (e) {
    if (/ 412$/.test(e?.message || '')) return { data: [] }; // Frost: no time series for this station and element set
    throw e;
  }
}

/** Frost's answer as a map: hour start (ms) → { t, mm, wind, gust, depth, at } of the hour ending at that stamp. */
export function frostHours(body) {
  const hours = new Map();
  for (const item of body?.data ?? []) {
    const ref = Date.parse(item?.referenceTime);
    if (!Number.isFinite(ref)) continue;
    for (const o of item.observations ?? []) {
      const key = Object.keys(EL).find((k) => EL[k] === o.elementId);
      if (!key || BAD_QUALITY.has(Number(o.qualityCode))) continue;
      const res = durationMs(o.timeResolution);
      if (res == null) continue;
      let at = ref;
      if (res >= 24 * HOUR) {
        if (key !== 'depth') continue; // only the daily snow depth is used from daily series
        if (new Date(ref).getUTCHours() === 0 && new Date(ref).getUTCMinutes() === 0) at = ref + (durationMs(o.timeOffset) ?? 0);
      } else if (res !== HOUR) continue;
      if (at % HOUR !== 0) continue;
      let v = o.value == null || o.value === '' ? null : Number(o.value);
      if (v == null || !Number.isFinite(v)) continue;
      if (key === 'depth') {
        if (v === -1) v = 0;
        else if (v < 0) continue;
      } else if (key !== 't' && v < 0) continue;
      const ms = at - HOUR;
      const h = hours.get(ms) ?? { t: null, mm: null, wind: null, gust: null, depth: null, at: null };
      if (h[key] == null || res === HOUR) h[key] = v; // an hourly snow depth wins over a daily one at the same time
      h.at = Math.max(h.at ?? 0, at);
      hours.set(ms, h);
    }
  }
  return hours;
}

export const frost = {
  id: 'frost',
  label: 'MET Norway (Frost)',
  covers: (lat, lon) => (lat >= 57.8 && lat <= 71.4 && lon >= 4.3 && lon <= 31.3) || (lat >= 74 && lat <= 81 && lon >= 10 && lon <= 34),
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 1, depth: 1 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 30, maxGapM: 400 },
  gridded: false,
  needsSecret: SECRET,

  /** Node only: Norway's current stations, with which carry air temperature (hourly) and snow depth. 3 requests. */
  async listStations(io) {
    const id = secretOf(io);
    if (!id || typeof io?.json !== 'function') return [];
    const ask = (extra) => io.json(`${BASE}/sources/v0.jsonld?${new URLSearchParams({ types: 'SensorSystem', country: 'NO', ...extra })}`, 86400, authHeaders(id));
    const [all, temp, snow] = await Promise.all([
      ask({ fields: 'id,name,geometry,masl' }),
      ask({ elements: EL.t, fields: 'id' }),
      ask({ elements: EL.depth, fields: 'id' }),
    ]);
    const ids = (r) => new Set((r?.data ?? []).map((s) => s.id));
    const hasT = ids(temp), hasD = ids(snow);
    const out = [];
    for (const s of all?.data ?? []) {
      const [lon, lat] = s.geometry?.coordinates ?? []; // GeoJSON order (concepts2.html, "Geometry specification")
      const alt = Number(s.masl);
      if (!/^[A-Za-z0-9:_.-]{1,40}$/.test(s.id || '') || ![lat, lon, alt].every(Number.isFinite)) continue;
      out.push({ id: s.id, name: s.name || s.id, lat, lon, alt, hourly: hasT.has(s.id), depth: hasD.has(s.id) });
    }
    return out;
  },

  async hourly(station, site, now, io) {
    const body = await fetchObservations(station, now, io);
    if (!body) return [];
    const { from, to } = historyWindow(now);
    const rows = [];
    for (const [ms, h] of [...frostHours(body)].sort((a, b) => a[0] - b[0])) {
      if (ms < from || ms > to) continue;
      const { snow, rain } = splitPrecip(h.mm, h.t);
      const row = measuredRow({ ms, t: h.t, snow, rain, wind: h.wind, gust: h.gust, depth: h.depth, issued: h.at }, 'frost', station, site);
      if (row) rows.push(row);
    }
    return rows;
  },

  /** The newest snow depth in the history window, and its change from the reading exactly 24 h before (else null). */
  async depth(station, now, io) {
    const body = await fetchObservations(station, now, io);
    if (!body) return null;
    const byEnd = new Map();
    for (const [ms, h] of frostHours(body)) if (h.depth != null && ms + HOUR <= now) byEnd.set(ms + HOUR, h.depth);
    if (!byEnd.size) return null;
    const at = Math.max(...byEnd.keys());
    const cm = byEnd.get(at);
    const before = byEnd.get(at - 24 * HOUR);
    return { cm, at, change24h: before == null ? null : Math.round((cm - before) * 10) / 10 };
  },
};
