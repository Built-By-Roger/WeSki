// GeoSphere Austria weather stations (the TAWES automatic network and the climate stations), hourly (issue #555).
// Data: GeoSphere Austria Data Hub, dataset klima-v2-1h "Stationsdaten für Österreich in stündlicher Auflösung"
// (https://data.hub.geosphere.at/dataset/klima-v2-1h, CC BY 4.0, credit "Datenquelle: GeoSphere Austria -
// https://data.hub.geosphere.at"). No key. 5 requests a second and 240 an hour per client.
//
// Why klima-v2-1h and not tawes-v1-10min: it has the same stations' hours already summed (96 values per parameter
// instead of 576), it is updated every 10 minutes (its newest hour is there a few minutes after the hour; precipitation
// of the newest hour sometimes a little later), and it carries the snow depth `sh` (snow stake, cm). Checked against
// tawes-v1-10min for St. Anton am Arlberg on 2026-12-13/17: `rr` equals the sum of the six 10-minute values ending at
// the stamp, `ffx` their maximum gust, `tl` and `sh` the 10-minute value at the stamp.
//
// Times: each value is stamped at the END of its hour (rr at 14:00 = precipitation 13:00-14:00; tl, sh = the reading at
// 14:00). A row keyed by its hour start ms takes the values stamped ms + 1 h.
//
// Fields:
// - t: `tl` (2 m air temperature at the end of the hour), corrected from the station's height to the site's (LAPSE).
// - wind: `ff` (the hour's mean wind, m/s). gust: `ffx` (the hour's highest gust, m/s).
// - snow, rain: `rr` (mm in the hour) split by splitPrecip at the station's own `tl`. No `rr` that hour: both null
//   (several mountain stations, e.g. Valluga, measure no precipitation at all).
// - depth: `sh` (cm) at the end of the hour; vis, code: null (not in the dataset).
//
// Requests: hourly() and depth() build the same URL, so one request (cached 1800 s) serves both; the URL names the
// window's hours and changes every hour: at most two requests per station per hour.

import { HOUR, hourOf, historyWindow, measuredRow, splitPrecip } from './common.js';
import { API, apiHour, readSeries } from './inca.js';

export const TAWES_DATASET = 'klima-v2-1h';
const TTL = 1800;
const PROBE_CHUNK = 150; // station ids per probe request in listStations (keeps the URL short)

const num = (x) => (x == null || !Number.isFinite(x) ? null : x);

function seriesUrl(id, now) {
  const { from, to } = historyWindow(now);
  return `${API}/station/historical/${TAWES_DATASET}?parameters=tl,rr,ff,ffx,sh&station_ids=${encodeURIComponent(id)}`
    + `&start=${apiHour(from + HOUR)}&end=${apiHour(to + HOUR)}&output_format=geojson`;
}

export const tawes = {
  id: 'tawes',
  label: 'GeoSphere Austria',
  // the stations stand in Austria (46.44-48.97 °N, 9.6-17.07 °E); the box leaves room for the 20 km window
  covers: (lat, lon) => lat > 46.2 && lat < 49.2 && lon > 9.3 && lon < 17.4,
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 1, depth: 1 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 20, maxGapM: 400 },
  gridded: false,
  needsSecret: null,

  /**
   * Node only. The active single stations of the metadata (the "COMBINED" entries are merged series of the same
   * places and are left out), then one probe of the last 48 hours of `tl` and `sh` per 150 stations: `hourly` when
   * the station sent a temperature, `depth` when it sent a snow depth. 1 + 2 requests. Takes io ({ text }) or a
   * fetchText function.
   */
  async listStations(io, now = Date.now()) {
    const getText = typeof io === 'function' ? io : io.text;
    const meta = JSON.parse(await getText(`${API}/station/historical/${TAWES_DATASET}/metadata`));
    const active = (meta.stations ?? []).filter((s) => s.is_active && s.type === 'INDIVIDUAL'
      && [s.lat, s.lon, s.altitude].every(Number.isFinite));
    const end = hourOf(now), start = end - 47 * HOUR;
    const seen = new Map();
    for (let i = 0; i < active.length; i += PROBE_CHUNK) {
      const ids = active.slice(i, i + PROBE_CHUNK).map((s) => s.id).join(',');
      const body = JSON.parse(await getText(`${API}/station/historical/${TAWES_DATASET}?parameters=tl,sh&station_ids=${ids}`
        + `&start=${apiHour(start)}&end=${apiHour(end)}&output_format=geojson`));
      for (const f of body.features ?? []) {
        const p = f.properties?.parameters ?? {};
        const has = (name) => (p[name]?.data ?? []).some((x) => num(x) != null);
        seen.set(String(f.properties?.station), { hourly: has('tl'), depth: has('sh') });
      }
    }
    return active.map((s) => ({ id: String(s.id), name: s.name, lat: s.lat, lon: s.lon, alt: s.altitude, ...(seen.get(String(s.id)) ?? { hourly: false, depth: false }) }))
      .filter((s) => s.hourly || s.depth);
  },

  /** One request (shared with depth()). */
  async hourly(station, site, now, io) {
    const { from, to } = historyWindow(now);
    const s = readSeries(await io.json(seriesUrl(station.id, now), TTL));
    const T = s.data('tl'), R = s.data('rr'), F = s.data('ff'), G = s.data('ffx'), D = s.data('sh');
    const rows = [];
    s.times.forEach((stamp, i) => {
      const ms = stamp - HOUR; // stamped at the end of its hour
      if (!(ms >= from && ms <= to)) return;
      const t = num(T[i]);
      const row = measuredRow({ ms, t, ...splitPrecip(num(R[i]), t), wind: num(F[i]), gust: num(G[i]), depth: num(D[i]), issued: stamp }, 'tawes', station, site);
      if (row) rows.push(row);
    });
    return rows.sort((a, b) => a.ms - b.ms);
  },

  /** The newest snow depth of the window, when it was read, and the change from the reading 24 h before it. One request. */
  async depth(station, now, io) {
    const s = readSeries(await io.json(seriesUrl(station.id, now), TTL));
    const D = s.data('sh');
    const at = new Map();
    s.times.forEach((stamp, i) => { if (num(D[i]) != null) at.set(stamp, D[i]); });
    if (!at.size) return null;
    const last = Math.max(...at.keys());
    const before = at.get(last - 24 * HOUR);
    const cm = at.get(last);
    return { cm, at: last, change24h: before == null ? null : Math.round((cm - before) * 10) / 10 };
  },
};
