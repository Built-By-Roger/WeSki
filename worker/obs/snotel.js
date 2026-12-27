// USDA NRCS SNOTEL (and the SCAN stations that measure snow depth), through the AWDB REST API (issue #555).
// https://wcc.sc.egov.usda.gov/awdbRestApi/ (docs: /awdbRestApi/swagger-ui/index.html). No key, no stated rate limit.
//
// One request per call: /services/v1/data for the station's hourly SNWD, WTEQ, PREC and TOBS over the history window;
// hourly() and depth() build the same URL for the same `now`, so the second call is a cache hit. A SCAN station without
// a `tz` costs one more request, the station's metadata, cached for a week.
//
// Times. AWDB stamps hourly values in the station's local STANDARD time with no offset ("2026-12-16 19:00"); the offset
// is the station's `dataTimeZone` (hours from UTC: −8 for every SNOTEL site outside Alaska, Utah and Colorado
// included, −9 in Alaska; SCAN sites use their own zone, −5 for Vermont). No daylight saving is applied. UTC = local −
// dataTimeZone. Each hourly value is an instantaneous reading at that time (SNWD, WTEQ, TOBS) or the gauge's
// accumulated total at that time (PREC), so the reading at T closes the hour [T − 1 h, T): the row keyed ms = T − 1 h
// takes t and depth from the reading at T, and precipitation from PREC(T) − PREC(T − 1 h).
//
// Fields (nothing is filled in; a missing reading stays null):
// - t: TOBS (°F) at the end of the hour → °C, then measuredRow corrects it to the site's height.
// - snow / rain: the PREC increment over the hour (in → mm), split with splitPrecip at the station's temperature
//   (the mean of TOBS at both ends of the hour, or the one that exists). No temperature at either end: both null,
//   because the phase is then unknown. The gauge reads to 0.1 in (2.5 mm) and wobbles by one step, so: a fall from
//   one hour to the next is null (a wobble, or a gauge emptied / the water-year reset), never 0; a rise counts only
//   above the highest total already read in the window (a rise that merely recovers an earlier wobble is 0, the gauge
//   holding no more water than before). A fall of more than RESET_IN is a reset: the highest total starts again there,
//   unless the total comes back within a day; then the low readings were a fault and the highest total stays. A rise of
//   more than RESET_IN in one hour is a fault too: null.
//   Either end of the hour missing: null. SCAN stations report PREC only once a day (00:00), so their hours have no
//   precipitation; their hourly PRCP (tipping bucket, unheated, reads 0 while it snows) is not used.
// - depth: SNWD (in) at the end of the hour → cm. A negative reading is null.
// - wind, gust, vis, code: null (SNOTEL measures none of them).
// Data are hourly and arrive within about an hour; the data request is cached 30 minutes (its URL changes every hour).

import { HOUR, historyWindow, hourOf, measuredRow, splitPrecip } from './common.js';
import { inUS } from '../weather-util.js';

const BASE = 'https://wcc.sc.egov.usda.gov/awdbRestApi/services/v1';
const DATA_TTL = 1800;
const META_TTL = 7 * 86400;
const RESET_IN = 2;
const BACK_IN = 0.5;
const FT = 0.3048;
const IN_MM = 25.4;

const fToC = (f) => (f - 32) * 5 / 9;
const r1 = (x) => Math.round(x * 10) / 10;

/** UTC ms → the station's local standard time as AWDB expects it ("yyyy-MM-dd HH:mm"). */
const awdbDate = (ms, tz) => new Date(ms + tz * HOUR).toISOString().slice(0, 16).replace('T', ' ');
/** AWDB's local standard time → UTC ms (null when the text is not a date). */
function utcOf(text, tz) {
  const m = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2})/.exec(text ?? '');
  return m ? Date.UTC(+m[1], m[2] - 1, +m[3], +m[4], +m[5]) - tz * HOUR : null;
}

export function dataUrl(station, now, tz) {
  const { from } = historyWindow(now);
  const q = new URLSearchParams({
    stationTriplets: station.id, elements: 'SNWD,WTEQ,PREC,TOBS', duration: 'HOURLY',
    beginDate: awdbDate(from, tz), endDate: awdbDate(hourOf(now), tz),
  });
  return `${BASE}/data?${q}`;
}

async function stationTz(station, io) {
  if (Number.isFinite(station.tz)) return station.tz;
  // The station table the Worker carries keeps no time zone. Every SNOTEL station reports in PST (−8), Alaska's in
  // AKST (−9): checked on all 919 active SNTL stations on 2026-12-17. SCAN stations differ, so they ask (cached a week).
  const [, state, network] = String(station.id).split(':');
  if (network === 'SNTL') return state === 'AK' ? -9 : -8;
  const meta = await io.json(`${BASE}/stations?${new URLSearchParams({ stationTriplets: station.id })}`, META_TTL);
  const tz = Array.isArray(meta) ? meta[0]?.dataTimeZone : null;
  return Number.isFinite(tz) ? tz : null;
}

/** Map element code → Map(UTC ms → value) from an AWDB data answer. */
async function readings(station, now, io) {
  const tz = await stationTz(station, io);
  if (tz == null) return null;
  const body = await io.json(dataUrl(station, now, tz), DATA_TTL);
  const out = new Map();
  const entry = (Array.isArray(body) ? body : []).find((s) => s.stationTriplet === station.id);
  for (const series of entry?.data ?? []) {
    const code = series.stationElement?.elementCode;
    if (!code || out.has(code)) continue; // the first ordinal only
    const m = new Map();
    for (const v of series.values ?? []) {
      const ms = utcOf(v.date, tz);
      if (ms != null && typeof v.value === 'number' && Number.isFinite(v.value)) m.set(ms, v.value);
    }
    out.set(code, m);
  }
  return out;
}

/** True when the total is back at (nearly) `level` within a day of `ms`: the low reading was a fault, not a reset. */
function comesBack(prec, ms, level) {
  for (let h = 1; h <= 24; h++) if (prec.get(ms + h * HOUR) >= level - BACK_IN) return true;
  return false;
}

/** Hourly precipitation (mm) keyed by hour start, by the rules in the header. */
function precipByHour(prec, from, to) {
  const out = new Map();
  let top = null;
  for (let ms = from - HOUR; ms <= to; ms += HOUR) {
    const a = prec.get(ms), b = prec.get(ms + HOUR);
    if (a != null && top == null) top = a;
    if (b == null) continue;
    if (a == null) { top = top == null ? b : Math.max(top, b); continue; }
    if (b < a) {
      if (a - b > RESET_IN && !comesBack(prec, ms + HOUR, a)) top = b;
      out.set(ms, null);
      continue;
    }
    // more than any hour brings (a fault), or still inside a run of low readings: unknown
    if (b - Math.max(top, a) > RESET_IN || top - b > RESET_IN) { out.set(ms, null); top = Math.max(top, b); continue; }
    out.set(ms, Math.max(0, b - Math.max(top, a)) * IN_MM);
    top = Math.max(top, b);
  }
  return out;
}

export const snotel = {
  id: 'snotel',
  label: 'USDA NRCS SNOTEL',
  covers: (lat, lon) => inUS(lat, lon),
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 2, depth: 2 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 30, maxGapM: 500 },
  gridded: false,
  needsSecret: null,

  /** SNOTEL stations and the SCAN stations with snow depth, in the US. `io` is { json } or a fetchText function. */
  async listStations(io) {
    const url = `${BASE}/stations?${new URLSearchParams({ stationTriplets: '*:*:SNTL,*:*:SCAN', elements: 'SNWD,TOBS,PREC', durations: 'HOURLY', returnStationElements: 'true' })}`;
    const list = typeof io === 'function' ? JSON.parse(await io(url)) : await io.json(url, META_TTL);
    const out = [];
    for (const s of Array.isArray(list) ? list : []) {
      const els = new Set((s.stationElements ?? []).filter((e) => e.durationName === 'HOURLY').map((e) => e.elementCode));
      const depth = els.has('SNWD');
      if (s.networkCode === 'SCAN' && !depth) continue;
      if (s.networkCode !== 'SNTL' && s.networkCode !== 'SCAN') continue;
      if (![s.latitude, s.longitude, s.elevation, s.dataTimeZone].every(Number.isFinite)) continue;
      if (!/^[A-Za-z0-9:_.-]{1,40}$/.test(s.stationTriplet ?? '')) continue;
      out.push({
        id: s.stationTriplet, name: s.name, lat: s.latitude, lon: s.longitude, alt: Math.round(s.elevation * FT),
        hourly: els.has('TOBS') || els.has('PREC'), depth, tz: s.dataTimeZone,
      });
    }
    return out;
  },

  async hourly(station, site, now, io) {
    const r = await readings(station, now, io);
    if (!r) return [];
    const { from, to } = historyWindow(now);
    const tobs = r.get('TOBS') ?? new Map(), snwd = r.get('SNWD') ?? new Map();
    const precip = precipByHour(r.get('PREC') ?? new Map(), from, to);
    const rows = [];
    for (let ms = from; ms <= to; ms += HOUR) {
      const end = ms + HOUR;
      const tEnd = tobs.has(end) ? fToC(tobs.get(end)) : null;
      const tStart = tobs.has(ms) ? fToC(tobs.get(ms)) : null;
      const tStation = tEnd != null && tStart != null ? (tEnd + tStart) / 2 : tEnd ?? tStart;
      const mm = precip.get(ms) ?? null;
      const { snow, rain } = tStation == null ? { snow: null, rain: null } : splitPrecip(mm, tStation);
      const d = snwd.get(end);
      const row = measuredRow({ ms, t: tEnd, snow, rain, depth: d != null && d >= 0 ? d * 2.54 : null, issued: end }, 'snotel', station, site);
      if (row) rows.push(row);
    }
    return rows;
  },

  /** Latest snow depth in the window: { cm, at, change24h, sweMm } (sweMm: WTEQ at the same time, or null). */
  async depth(station, now, io) {
    const r = await readings(station, now, io);
    const snwd = r?.get('SNWD');
    if (!snwd) return null;
    let at = null;
    for (const [ms, v] of snwd) if (v >= 0 && ms <= now && (at == null || ms > at)) at = ms;
    if (at == null) return null;
    const cm = snwd.get(at) * 2.54, before = snwd.get(at - 24 * HOUR);
    const swe = r.get('WTEQ')?.get(at);
    return {
      cm: r1(cm), at, change24h: before != null && before >= 0 ? r1(cm - before * 2.54) : null,
      sweMm: swe != null && swe >= 0 ? Math.round(swe * IN_MM) : null,
    };
  },
};
