// GeoSphere Austria INCA hourly analysis on a 1 km grid (issue #555): measured-weather adapter for any point of its
// domain (Austria and the border regions). Data: GeoSphere Austria Data Hub, dataset inca-v2-1h-1km
// (https://data.hub.geosphere.at/dataset/inca-v2-1h-1km, CC BY 4.0, credit "Datenquelle: GeoSphere Austria -
// https://data.hub.geosphere.at"). No key. The API allows 5 requests a second and 240 an hour per client.
//
// INCA blends the stations, radar, satellite and a weather model onto a 1 km terrain grid every hour. It is an analysis,
// not a single station: the row's `model` names the grid point the API answered with.
//
// Times: the API stamps each value at the END of its hour. `tp` at 14:00 is the precipitation of 13:00-14:00, and
// `2t`, `10u`, `10v` are the analysis valid at 14:00. A row keyed by its hour start ms therefore takes the values
// stamped ms + 1 h. The analysis is published about 1 to 1.5 h after its time, so the newest hour or two of the
// window are usually not there yet (left out, never filled).
//
// Fields:
// - t: `2t` (°C, 2 m). The API does not give the grid's terrain height for the point (the orography is a separate
//   NetCDF file), so the analysis is taken as valid at the site's own height: no height correction.
// - wind: speed from the components `10u`, `10v` (m/s, 10 m). gust: null (the dataset has no gust).
// - snow, rain: `tp` (kg m-2 = mm in the hour) split by splitPrecip at the analysis temperature (0 °C or colder: snow
//   10:1). An hour with no `tp` value stays null for both.
// - vis, code, depth: null (not in the dataset).
//
// Requests: one per hourly() call, cached 1800 s. The URL names the window's hours, so it changes every hour: at most
// two requests per site per hour.

import { HOUR, distanceKm, historyWindow, measuredRow, splitPrecip } from './common.js';

export const API = 'https://dataset.api.hub.geosphere.at/v1';
export const INCA_DATASET = 'inca-v2-1h-1km';
const TTL = 1800;

/** `2026-12-17T03:00` for a UTC ms: the API's start/end format. */
export const apiHour = (ms) => new Date(ms).toISOString().slice(0, 16);

/**
 * Austria Lambert (lat_1 49°, lat_2 46°, lat_0 47.5°, lon_0 13°20′, false easting and northing 400 km), the projection
 * of INCA (EPSG:31287, Bessel) and SNOWGRID (EPSG:3416, GRS80). The datum shift to WGS84 (about 100 m) is ignored:
 * it is only used to test whether a point lies inside a grid.
 */
export function austriaLambert(lat, lon, ellipsoid = 'bessel') {
  const [a, rf] = ellipsoid === 'grs80' ? [6378137, 298.257222101] : [6377397.155, 299.1528128];
  const f = 1 / rf, e = Math.sqrt(2 * f - f * f), rad = Math.PI / 180;
  const m = (p) => Math.cos(p) / Math.sqrt(1 - (e * Math.sin(p)) ** 2);
  const t = (p) => Math.tan(Math.PI / 4 - p / 2) / ((1 - e * Math.sin(p)) / (1 + e * Math.sin(p))) ** (e / 2);
  const p1 = 49 * rad, p2 = 46 * rad, p0 = 47.5 * rad;
  const n = (Math.log(m(p1)) - Math.log(m(p2))) / (Math.log(t(p1)) - Math.log(t(p2)));
  const F = m(p1) / (n * t(p1) ** n), r0 = a * F * t(p0) ** n, r = a * F * t(lat * rad) ** n;
  const th = n * (lon - (13 + 1 / 3)) * rad;
  return { x: 400000 + r * Math.sin(th), y: 400000 + r0 - r * Math.cos(th) };
}

// The grid's extent from the dataset's metadata (`grid_bounds`, metres): x 20-720 km, y 190-620 km. One cell kept free
// at the edges.
const INCA_GRID = { xMin: 21000, xMax: 719000, yMin: 191000, yMax: 619000 };

/** The GeoJSON answer of a timeseries or station request: times (ms of each stamp), one parameter's data, the point. */
export function readSeries(body, feature = 0) {
  const times = (body?.timestamps ?? []).map((s) => Date.parse(s));
  const f = body?.features?.[feature];
  const p = f?.properties?.parameters ?? {};
  return { times, data: (name) => p[name]?.data ?? [], coords: f?.geometry?.coordinates ?? null };
}

const num = (x) => (x == null || !Number.isFinite(x) ? null : x);

export const inca = {
  id: 'inca',
  label: 'GeoSphere Austria INCA analysis',
  covers(lat, lon) {
    if (!(lat > 45 && lat < 50 && lon > 7.5 && lon < 18.5)) return false;
    const { x, y } = austriaLambert(lat, lon);
    return x >= INCA_GRID.xMin && x <= INCA_GRID.xMax && y >= INCA_GRID.yMin && y <= INCA_GRID.yMax;
  },
  provides: { hourly: true, depth: false },
  maxUrls: { hourly: 1, depth: 0 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 0, maxGapM: 0 }, // gridded: not used
  gridded: true,
  needsSecret: null,
  async listStations() { return []; },

  /** `station` is the site itself (gridded). One request. */
  async hourly(station, site, now, io) {
    const { from, to } = historyWindow(now);
    const lat = station.lat ?? site.lat, lon = station.lon ?? site.lon;
    const url = `${API}/timeseries/historical/${INCA_DATASET}?parameters=2t,tp,10u,10v&lat_lon=${lat.toFixed(3)},${lon.toFixed(3)}`
      + `&start=${apiHour(from + HOUR)}&end=${apiHour(to + HOUR)}&output_format=geojson`;
    const s = readSeries(await io.json(url, TTL));
    const [glon, glat] = s.coords ?? [lon, lat];
    const point = {
      id: station.id ?? `${glat.toFixed(4)}_${glon.toFixed(4)}`,
      alt: Number.isFinite(station.alt) ? station.alt : site.alt, // no grid height from the API: valid at the site's height
      km: Math.round(distanceKm(site, { lat: glat, lon: glon }) * 10) / 10,
      gap: null,
    };
    const T = s.data('2t'), P = s.data('tp'), U = s.data('10u'), V = s.data('10v');
    const rows = [];
    s.times.forEach((stamp, i) => {
      const ms = stamp - HOUR; // the value stamped at the end of its hour
      if (!(ms >= from && ms <= to)) return;
      const t = num(T[i]), u = num(U[i]), v = num(V[i]);
      const wind = u == null || v == null ? null : Math.hypot(u, v);
      const row = measuredRow({ ms, t, ...splitPrecip(num(P[i]), t), wind, issued: stamp }, 'inca', point, site);
      if (row) rows.push(row);
    });
    return rows.sort((a, b) => a.ms - b.ms);
  },

  async depth() { return null; },
};
