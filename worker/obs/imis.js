// SLF IMIS automatic stations (Switzerland and Liechtenstein): measured snow depth, temperature and wind on the
// mountains themselves, mostly 2,000 to 3,300 m (issue #555). The contract is in worker/obs/common.js.
//
// Source: the SLF Measurement API, https://measurement-api.slf.ch (OpenAPI at /openapi.json, read 2026-12-17).
//   /public/api/imis/stations                                   every active station, WGS84 lat/lon and elevation (m)
//   /public/api/imis/station/<code>/measurements?period_in_days=7          30-minute values
//   (/public/api/imis/station/<code>/measurements-precipitation has the unheated rain gauges: not used, see snow below)
// period_in_days takes only 1, 3 or 7, so 7 is the shortest that covers the 96 hours of history (about 115 KB a station).
// Licence: CC BY 4.0, credit "WSL Institute for Snow and Avalanche Research SLF" with a link to www.slf.ch
// (https://www.slf.ch/en/services-and-products/slf-data-service, read 2026-12-17). The same page asks that the services
// are not used in a way that could overload them, so every answer is kept in Cloudflare's cache for 30 minutes (the data
// itself changes every 30 minutes); a station is asked at most twice an hour per Cloudflare location.
//
// Time stamps: `measure_date` is UTC and marks the END of the interval ("mean over last 30 minutes", "sum over last 10
// minutes"). The hour starting at H (covering [H, H + 1 h)) is made of the values stamped H + 30 min and H + 60 min
// (precipitation: H + 10 min to H + 60 min).
//
// How each field of an hour is derived (nothing is filled in; a field without values in that hour stays null):
// - t: the mean of the hour's 30-minute means of TA_30MIN_MEAN that are present (one or two), then corrected to the
//   site's height by measuredRow.
// - wind: the mean of VW_30MIN_MEAN (vectorial 30-minute means) present in the hour; gust: the largest VW_30MIN_MAX
//   (5-second peak) in the hour. m/s as served.
// - depth: HS (cm) of the hour's last 30-minute value.
// - snow, rain: null, always. Most stations have a rain gauge, but SLF says the solar-powered stations "preclude the use
//   of the heated and ventilated sensors" (description-of-automated-stations, read 2026-12-17), and that new snow "cannot
//   be measured directly by automated stations". An unheated gauge misses snow in wind and when it ices, so its hours must
//   not count as measured snowfall (snowMeasured), which is what lets confidence reach High. The gauge is not asked.
//   Snow is never derived from the depth either, which settles and drifts.
// - vis, code: null (not measured).
import { measuredRow, historyWindow, HOUR } from './common.js';

export const IMIS_BASE = 'https://measurement-api.slf.ch/public/api/imis';
const TTL = 1800; // seconds; the data are 30-minute values, and SLF asks not to overload the service

const measurementsUrl = (code) => `${IMIS_BASE}/station/${encodeURIComponent(code)}/measurements?period_in_days=7`;
const num = (x) => (typeof x === 'number' && Number.isFinite(x) ? x : null);

/** The hour start a value stamped at `at` (end of its interval) belongs to. */
const hourEnding = (at) => Math.ceil(at / HOUR) * HOUR - HOUR;

const mean = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) / xs.length : null);

/** 30-minute measurements grouped into hours: Map(hour start -> { ta: [], vw: [], gust: [], hs: { at, cm }, last }). */
function hoursOf(measurements) {
  const out = new Map();
  for (const m of Array.isArray(measurements) ? measurements : []) {
    const at = Date.parse(m?.measure_date);
    if (!Number.isFinite(at)) continue;
    const ms = hourEnding(at);
    if (!out.has(ms)) out.set(ms, { ta: [], vw: [], gust: [], hs: null, last: null });
    const h = out.get(ms);
    const ta = num(m.TA_30MIN_MEAN), vw = num(m.VW_30MIN_MEAN), vx = num(m.VW_30MIN_MAX), hs = num(m.HS);
    if (ta != null) h.ta.push(ta);
    if (vw != null) h.vw.push(vw);
    if (vx != null) h.gust.push(vx);
    if (hs != null && (!h.hs || at > h.hs.at)) h.hs = { at, cm: hs };
    if ((ta != null || vw != null || vx != null || hs != null) && (h.last == null || at > h.last)) h.last = at;
  }
  return out;
}

export const imis = {
  id: 'imis',
  label: 'WSL Institute for Snow and Avalanche Research SLF',
  covers: (lat, lon) => lat > 45.75 && lat < 47.9 && lon > 5.9 && lon < 10.6,
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 1, depth: 1 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 15, maxGapM: 400 },
  gridded: false,
  needsSecret: null,

  /**
   * Every active IMIS station (Node, for the offline station builder). Three requests: the list, and the last 24 hours
   * of all stations' measurements and precipitation, to see which stations really report snow depth and precipitation.
   * `rr` says whether the station has a rain gauge (kept for the record; the gauge is not used, see snow above).
   */
  async listStations(io) {
    const getJson = typeof io === 'function' ? async (url) => JSON.parse(await io(url)) : (url) => io.json(url, 86400);
    const [stations, recent, rain] = await Promise.all([getJson(`${IMIS_BASE}/stations`), getJson(`${IMIS_BASE}/measurements`), getJson(`${IMIS_BASE}/measurements-precipitation`)]);
    const hs = new Set(), hourly = new Set(), rr = new Set();
    for (const m of recent ?? []) {
      if (num(m.HS) != null) hs.add(m.station_code);
      if (num(m.TA_30MIN_MEAN) != null || num(m.VW_30MIN_MEAN) != null) hourly.add(m.station_code);
    }
    for (const r of rain ?? []) if (num(r.RR_10MIN_SUM) != null) rr.add(r.station_code);
    return (stations ?? [])
      .filter((s) => /^[A-Za-z0-9:_.-]{1,40}$/.test(s.code ?? '') && [s.lat, s.lon, s.elevation].every(Number.isFinite))
      .map((s) => ({
        id: s.code, name: s.label, lat: s.lat, lon: s.lon, alt: s.elevation,
        hourly: hourly.has(s.code), depth: hs.has(s.code), rr: rr.has(s.code), type: s.type,
      }));
  },

  /** The measured hours of historyWindow(now), oldest first: temperature, wind and depth, never precipitation. One request. */
  async hourly(station, site, now, io) {
    const hours = hoursOf(await io.json(measurementsUrl(station.id), TTL));
    const { from, to } = historyWindow(now);
    const rows = [];
    for (let ms = from; ms <= to; ms += HOUR) {
      const h = hours.get(ms);
      if (!h) continue;
      const row = measuredRow({
        ms, t: mean(h.ta), snow: null, rain: null,
        wind: mean(h.vw),
        gust: h.gust.length ? Math.max(...h.gust) : null,
        depth: h.hs?.cm ?? null,
        issued: h.last,
      }, 'imis', station, site);
      if (row) rows.push(row);
    }
    return rows;
  },

  /** The latest snow depth (cm), when it was measured, and its change over the 24 hours before. One request. */
  async depth(station, now, io) {
    const measurements = await io.json(measurementsUrl(station.id), TTL);
    const byAt = new Map();
    for (const m of Array.isArray(measurements) ? measurements : []) {
      const at = Date.parse(m?.measure_date), hs = num(m?.HS);
      if (Number.isFinite(at) && hs != null && at <= now) byAt.set(at, hs);
    }
    if (!byAt.size) return null;
    const at = Math.max(...byAt.keys());
    if (now - at > 6 * HOUR) return null; // a station that stopped reporting: no current depth
    const before = byAt.get(at - 24 * HOUR);
    const cm = Math.round(byAt.get(at) * 10) / 10;
    return { cm, at, change24h: before == null ? null : Math.round((byAt.get(at) - before) * 10) / 10 };
  },
};
