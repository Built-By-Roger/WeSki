// MeteoSwiss SwissMetNet automatic stations (about 158 in Switzerland): hourly temperature, precipitation, wind and,
// at some stations, automatic snow depth (issue #555). The contract is in worker/obs/common.js.
//
// Source: MeteoSwiss open data, STAC collection `ch.meteoschweiz.ogd-smn` on data.geo.admin.ch (read 2026-12-17):
//   https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/<sta>/ogd-smn_<sta>_h_now.csv     hourly, since 00:00 UTC today
//   https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn/<sta>/ogd-smn_<sta>_h_recent.csv  hourly, 1 January to yesterday
// (`<sta>` is the station's abbreviation in lower case). The recent file grows through the year (1.1 MB by December), so
// only its last 40 KB are asked for with a byte range (the server answers 206; about 250 rows, more than the 96 hours
// needed). Its rows start mid-line, so the first is dropped, and the columns are read from the now file's header (the two
// files have the same columns; a row with another number of fields is skipped).
// Station list: ogd-smn_meta_stations.csv (WGS84 and height) and ogd-smn_meta_datainventory.csv (which parameters a
// station measures and until when), both ISO-8859-1 with `;`.
// Licence: the collection says CC-BY; MeteoSwiss open data is CC BY 4.0 with the credit "Source: MeteoSwiss" (see
// docs/FORECAST_SOURCES.md for what could and could not be read).
//
// Time stamps: `reference_timestamp` ("17.12.2026 03:00") is UTC and marks the END of the hour a value covers. Checked
// on Zermatt's 2026-12-17 files: the hourly gust peak stamped 01:00 (7.6 m/s) is the largest 10-minute peak stamped
// 00:10 to 01:00, not 01:00 to 01:50 (6.8). So the row stamped H + 1 h is the hour starting at H.
//
// Fields (each hour; a blank value stays null):
// - t: tre200h0, air temperature 2 m, hourly mean (°C), corrected to the site's height by measuredRow.
// - wind: fkl010h0, scalar hourly mean wind (m/s); gust: fkl010h1, hourly peak one-second gust (m/s).
// - snow, rain: rre150h0, hourly precipitation total (mm), split by splitPrecip at the hour's mean station temperature
//   (10:1 at 0 °C or colder). There is no hourly new-snow parameter in SwissMetNet, and snow is not derived from depth.
// - depth: htoauths, automatic snow depth, the instantaneous value at the end of the hour (cm), at the stations that
//   measure it. vis, code: null.
// MeteoSwiss updates the files every 10 minutes (now) and once a day around 03:00 UTC (recent). Cache: 30 minutes for
// the now file, an hour for the recent tail. Between midnight and the daily update of the recent file the hours of the
// day before may be in neither file; they are then left out, not filled.
import { measuredRow, splitPrecip, historyWindow, HOUR } from './common.js';

export const SMN_BASE = 'https://data.geo.admin.ch/ch.meteoschweiz.ogd-smn';
const TTL_NOW = 1800, TTL_RECENT = 3600;
const TAIL_BYTES = 40000;

const fileUrl = (sta, which) => { const s = sta.toLowerCase(); return `${SMN_BASE}/${s}/ogd-smn_${s}_h_${which}.csv`; };

/** "17.12.2026 03:00" (UTC) -> ms, or NaN. */
export function stampMs(s) {
  const m = /^(\d{2})\.(\d{2})\.(\d{4}) (\d{2}):(\d{2})$/.exec(String(s ?? '').trim());
  return m ? Date.UTC(+m[3], +m[2] - 1, +m[1], +m[4], +m[5]) : NaN;
}

const num = (x) => { if (x == null || x === '') return null; const v = Number(x); return Number.isFinite(v) ? v : null; };

/** Hourly rows of one or more CSV bodies, by hour start: Map(ms -> { t, mm, wind, gust, depth, end }). */
export function parseHourly(header, ...bodies) {
  const cols = header.trim().split(';');
  const at = (name) => cols.indexOf(name);
  const iT = at('tre200h0'), iP = at('rre150h0'), iW = at('fkl010h0'), iG = at('fkl010h1'), iD = at('htoauths'), iS = at('reference_timestamp');
  const out = new Map();
  for (const body of bodies) {
    for (const line of String(body ?? '').split('\n')) {
      const f = line.replace(/\r$/, '').split(';');
      if (f.length !== cols.length) continue; // the header, a line cut by the byte range, or a blank line
      const end = stampMs(f[iS]);
      if (!Number.isFinite(end)) continue;
      const get = (i) => (i < 0 ? null : num(f[i]));
      out.set(end - HOUR, { t: get(iT), mm: get(iP), wind: get(iW), gust: get(iG), depth: get(iD), end });
    }
  }
  return out;
}

async function load(station, io) {
  const now = await io.text(fileUrl(station.id, 'now'), TTL_NOW);
  const header = now.slice(0, now.indexOf('\n'));
  // without the recent file only today's hours are there
  const recent = await io.text(fileUrl(station.id, 'recent'), TTL_RECENT, { range: `bytes=-${TAIL_BYTES}` }).catch(() => '');
  // the tail starts mid-line: drop everything up to the first line break (a whole file, if the range was ignored, loses its header)
  const tail = recent.slice(recent.indexOf('\n') + 1);
  return parseHourly(header, tail, now);
}

export const smn = {
  id: 'smn',
  label: 'MeteoSwiss',
  covers: (lat, lon) => lat > 45.75 && lat < 47.9 && lon > 5.9 && lon < 10.6,
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 2, depth: 2 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 15, maxGapM: 400 },
  gridded: false,
  needsSecret: null,

  /** Every SwissMetNet station with hourly temperature (Node, for the offline station builder). Two requests. */
  async listStations(io) {
    const getText = typeof io === 'function' ? io : (url) => io.text(url, 86400);
    const [meta, inventory] = await Promise.all([getText(`${SMN_BASE}/ogd-smn_meta_stations.csv`), getText(`${SMN_BASE}/ogd-smn_meta_datainventory.csv`)]);
    const active = new Map(); // station -> Set of parameters still measured (no data_till)
    for (const line of inventory.split('\n').slice(1)) {
      const [sta, param, , , till] = line.replace(/\r$/, '').split(';');
      if (!sta || !param || (till ?? '').trim()) continue;
      if (!active.has(sta)) active.set(sta, new Set());
      active.get(sta).add(param);
    }
    const rows = meta.split('\n').map((l) => l.replace(/\r$/, '').split(';'));
    const head = rows[0];
    const c = (name) => head.indexOf(name);
    const [iId, iName, iAlt, iLat, iLon] = ['station_abbr', 'station_name', 'station_height_masl', 'station_coordinates_wgs84_lat', 'station_coordinates_wgs84_lon'].map(c);
    const out = [];
    for (const f of rows.slice(1)) {
      const id = f[iId], lat = num(f[iLat]), lon = num(f[iLon]), alt = num(f[iAlt]);
      if (!/^[A-Za-z0-9:_.-]{1,40}$/.test(id ?? '') || lat == null || lon == null || alt == null) continue;
      const params = active.get(id) ?? new Set();
      out.push({ id, name: f[iName], lat, lon, alt, hourly: params.has('tre200h0'), depth: params.has('htoauths') });
    }
    return out;
  },

  /** The measured hours of historyWindow(now), oldest first. Two requests (the now file and the tail of the recent one). */
  async hourly(station, site, now, io) {
    const hours = await load(station, io);
    const { from, to } = historyWindow(now);
    const rows = [];
    for (let ms = from; ms <= to; ms += HOUR) {
      const h = hours.get(ms);
      if (!h) continue;
      const { snow, rain } = splitPrecip(h.mm, h.t);
      const row = measuredRow({ ms, t: h.t, snow, rain, wind: h.wind, gust: h.gust, depth: h.depth, issued: h.end }, 'smn', station, site);
      if (row) rows.push(row);
    }
    return rows;
  },

  /** The latest hourly snow depth (cm), when it was measured (the end of its hour) and the change over 24 hours. Two requests (the same files as `hourly`). */
  async depth(station, now, io) {
    const hours = await load(station, io);
    let last = null;
    for (const h of hours.values()) if (h.depth != null && h.end <= now && (!last || h.end > last.end)) last = h;
    if (!last || now - last.end > 6 * HOUR) return null;
    const before = hours.get(last.end - HOUR - 24 * HOUR)?.depth;
    return { cm: last.depth, at: last.end, change24h: before == null ? null : Math.round((last.depth - before) * 10) / 10 };
  },
};
