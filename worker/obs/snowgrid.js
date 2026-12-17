// GeoSphere Austria SNOWGRID-CL snow depth analysis, daily on a 1 km grid over Austria (issue #555).
// Data: GeoSphere Austria Data Hub, dataset snowgrid_cl-v2-1d-1km (https://data.hub.geosphere.at/dataset/snowgrid_cl-v2-1d-1km,
// CC BY 4.0, credit "Datenquelle: GeoSphere Austria - https://data.hub.geosphere.at"). No key. 5 requests a second,
// 240 an hour per client.
//
// It is a snow model driven by the measured weather, not a snow stake: depth() says so with `analysis: true`.
// Times: one value a day, stamped 00:00 UTC of its day; `at` is that stamp as the API gives it. The dataset runs about
// two days behind (on 2026-12-17 the newest day was 2026-12-15).
// Fields: `snow_depth` (m) → cm. change24h: the newest day minus the day before, when both are there.
// Requests: one per depth() call, cached 6 h; the URL names the day, so at most four requests per site per day.

import { API, apiHour, austriaLambert, readSeries } from './inca.js';

export const SNOWGRID_DATASET = 'snowgrid_cl-v2-1d-1km';
const DAY = 86400e3;
const TTL = 6 * 3600;
const LOOKBACK_DAYS = 10;
// `grid_bounds` of the metadata in Austria Lambert (EPSG:3416, metres): x 112.5-695.5 km, y 258.5-586.5 km. The grid
// is a rectangle round Austria; points outside the country come back without values (depth() then returns null).
const GRID = { xMin: 113500, xMax: 694500, yMin: 259500, yMax: 585500 };

const num = (x) => (x == null || !Number.isFinite(x) ? null : x);

export const snowgrid = {
  id: 'snowgrid',
  label: 'GeoSphere Austria SNOWGRID',
  covers(lat, lon) {
    if (!(lat > 46 && lat < 49.5 && lon > 9 && lon < 17.6)) return false;
    const { x, y } = austriaLambert(lat, lon, 'grs80');
    return x >= GRID.xMin && x <= GRID.xMax && y >= GRID.yMin && y <= GRID.yMax;
  },
  provides: { hourly: false, depth: true },
  maxUrls: { hourly: 0, depth: 1 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 0, maxGapM: 0 }, // gridded: not used
  gridded: true,
  needsSecret: null,
  async listStations() { return []; },
  async hourly() { return []; },

  /** `site` is the place itself (gridded). One request. */
  async depth(site, now, io) {
    const day = Math.floor(now / DAY) * DAY;
    const url = `${API}/timeseries/historical/${SNOWGRID_DATASET}?parameters=snow_depth&lat_lon=${site.lat.toFixed(3)},${site.lon.toFixed(3)}`
      + `&start=${apiHour(day - LOOKBACK_DAYS * DAY)}&end=${apiHour(day)}&output_format=geojson`;
    const s = readSeries(await io.json(url, TTL));
    const D = s.data('snow_depth');
    const byDay = new Map();
    s.times.forEach((stamp, i) => { if (num(D[i]) != null) byDay.set(stamp, Math.round(D[i] * 1000) / 10); });
    if (!byDay.size) return null;
    const at = Math.max(...byDay.keys());
    const cm = byDay.get(at), before = byDay.get(at - DAY);
    return { cm, at, change24h: before == null ? null : Math.round((cm - before) * 10) / 10, analysis: true };
  },
};
