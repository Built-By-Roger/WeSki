// Measured weather from the Japan Meteorological Agency's AMeDAS stations (issue #555), through the JSON files behind
// the JMA website's AMeDAS page (https://www.jma.go.jp/bosai/amedas/). These files are not a documented API: they
// are asked rarely, cached hard, and any shape we do not expect gives no rows (never an error).
//
// Licence: JMA website Terms of Use, based on the Public Data License (Version 1.0) and compatible with CC BY 4.0
// (https://www.jma.go.jp/jma/en/copyright.html); commercial use allowed. Credit: "Source: Japan Meteorological Agency
// website (https://www.jma.go.jp/bosai/amedas/)"; because temperatures are corrected to the resort's height (edited
// content) the credit must also say so, e.g. "Created by SkiWithMe based on AMeDAS observations (Japan Meteorological
// Agency) (https://www.jma.go.jp/bosai/amedas/)", never in a way that looks like the government made it.
//
// Files: `const/amedastable.json` (stations: lat/lon as [degrees, minutes], `alt` in m, `elems` a string of flags
// whose 1st character is temperature, 2nd precipitation, 6th snow depth) and `data/point/<code>/<yyyymmdd>_<hh>.json`
// (one 3-hour block, hh = 00, 03, … 21 JST, of 10-minute records keyed yyyymmddHHMMSS in JST, UTC+9). Each value is
// [value, quality]; only quality 0 (normal) is used: 1 (some data missing in the period), 4, 5, 6 (insufficient,
// missing, other) and null (the station has no such sensor; JMA then puts a 0 in the value) count as not measured.
//
// Time stamping: the record at HH:00 JST holds the values of the hour that ends then (precipitation1h, snow1h) and the
// instant values at HH:00 (temp, wind = 10-minute mean, snow depth, visibility). So the HH:00 JST record fills the row
// whose UTC hour starts at HH:00 JST − 9 h − 1 h. Snow fields are given on the hour only.
//
// Fields per hour, from the HH:00 record (JMA's own hourly table reports the same on-the-hour values):
// - t: `temp` (°C at HH:00). wind: `wind` (m/s, 10-minute mean at HH:00).
// - gust: null. JMA's `gust` is the day's highest gust so far (with `gustTime`), not the hour's.
// - snow: `snow1h` (cm, the snow depth gained in the hour, JMA's 降雪の深さ) where the station measures depth; else
//   `precipitation1h` (mm) split by splitPrecip at the station's temperature. rain: from `precipitation1h` by
//   splitPrecip, except in an hour with measured new snow above 0 °C (a mix whose split is unknown): rain is then null.
// - vis: `visibility` (m), at a few staffed stations only. depth: `snow` (cm at HH:00). code: null (JMA's `weather`
//   is its own code, not WMO).
//
// Budget: 96 hours would be 32 blocks. hourly() asks the 3 newest blocks only, which gives the last 7 to 9 hours
// (a block holds 3 hour-ends; the newest is partly filled). depth() asks the newest block (the same URL as hourly(),
// so a cache hit) and the block 24 hours earlier for change24h: 2 requests, 3 when the newest block has no depth yet.
// TTLs: the newest block 10 min (JMA adds a record every 10 minutes), older blocks 6 h (complete; JMA keeps them
// about 10 days), the station table 1 day.

import { HOUR, historyWindow, measuredRow, splitPrecip } from './common.js';

const BASE = 'https://www.jma.go.jp/bosai/amedas';
const JST = 9 * HOUR;
const BLOCK = 3 * HOUR;
const LAG = 20 * 60e3; // a record shows up about 15 minutes after its time
const TTL_NEW = 600, TTL_OLD = 6 * 3600, TTL_TABLE = 86400;

const pad = (n) => String(n).padStart(2, '0');
/** Start (UTC ms) of the 3-hour JST block holding `ms`. */
const blockOf = (ms) => Math.floor((ms + JST) / BLOCK) * BLOCK - JST;
/** File name of the JST block starting at `start` (UTC ms). */
export function blockName(start) {
  const d = new Date(start + JST);
  return `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}_${pad(d.getUTCHours())}`;
}
/** UTC ms of a JST key yyyymmddHHMMSS, or null. */
export function jstKey(k) {
  const m = /^(\d{4})(\d{2})(\d{2})(\d{2})(\d{2})(\d{2})$/.exec(k);
  return m ? Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5], +m[6]) - JST : null;
}
/** A [value, quality] pair's value when the quality is 0 (normal), else null. */
const val = (x) => (Array.isArray(x) && x[1] === 0 && typeof x[0] === 'number' && Number.isFinite(x[0]) ? x[0] : null);
const isObj = (x) => x != null && typeof x === 'object' && !Array.isArray(x);
const validId = (id) => /^\d{5}$/.test(String(id ?? ''));

/** One block's on-the-hour records as Map(end UTC ms → record); empty for any failure or unexpected shape. */
async function fetchBlock(id, start, newest, io) {
  try {
    const body = await io.json(`${BASE}/data/point/${id}/${blockName(start)}.json`, newest ? TTL_NEW : TTL_OLD);
    const out = new Map();
    if (!isObj(body)) return out;
    for (const [k, rec] of Object.entries(body)) {
      const at = jstKey(k);
      if (at == null || !isObj(rec) || at % HOUR !== 0 || at < start || at >= start + BLOCK) continue;
      out.set(at, rec);
    }
    return out;
  } catch {
    return new Map();
  }
}

function rowOf(end, rec, station, site) {
  const t = val(rec.temp), mm = val(rec.precipitation1h), new1h = val(rec.snow1h);
  const split = splitPrecip(mm, t);
  let snow = split.snow, rain = split.rain;
  if (new1h != null) {
    snow = Math.max(0, new1h);
    if (snow > 0 && !(t != null && t <= 0)) rain = null;
  }
  return measuredRow({ ms: end - HOUR, t, snow, rain, wind: val(rec.wind), gust: null, vis: val(rec.visibility), depth: val(rec.snow), issued: end }, amedas.id, station, site);
}

export const amedas = {
  id: 'amedas',
  label: 'Japan Meteorological Agency (AMeDAS)',
  covers: (lat, lon) => lat > 24 && lat < 46 && lon > 122 && lon < 149,
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 3, depth: 3 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 15, maxGapM: 400 },
  gridded: false,
  needsSecret: null,

  /** Every AMeDAS station from the station table (1 request). `io` is { json } or a fetchText function. */
  async listStations(io) {
    const body = typeof io === 'function' ? JSON.parse(await io(`${BASE}/const/amedastable.json`)) : await io.json(`${BASE}/const/amedastable.json`, TTL_TABLE);
    const out = [];
    for (const [id, s] of Object.entries(isObj(body) ? body : {})) {
      if (!validId(id) || !isObj(s) || !Array.isArray(s.lat) || !Array.isArray(s.lon)) continue;
      const lat = s.lat[0] + s.lat[1] / 60, lon = s.lon[0] + s.lon[1] / 60, alt = s.alt;
      if (![lat, lon, alt].every(Number.isFinite)) continue;
      const e = String(s.elems ?? '');
      out.push({ id, name: s.enName || s.kjName || id, lat: Math.round(lat * 1e4) / 1e4, lon: Math.round(lon * 1e4) / 1e4, alt, hourly: e[0] === '1' || e[1] === '1', depth: e[5] === '1' });
    }
    return out;
  },

  /** The hours of the 3 newest blocks (7 to 9 hours) that fall in the history window, oldest first. */
  async hourly(station, site, now, io) {
    if (!validId(station?.id)) return [];
    const { from, to } = historyWindow(now);
    const newest = blockOf(now - LAG);
    const recs = new Map();
    for (let i = 2; i >= 0; i--) for (const [k, v] of await fetchBlock(station.id, newest - i * BLOCK, i === 0, io)) recs.set(k, v);
    const rows = [];
    for (const end of [...recs.keys()].sort((a, b) => a - b)) {
      if (end - HOUR < from || end - HOUR > to) continue;
      const row = rowOf(end, recs.get(end), station, site);
      if (row) rows.push(row);
    }
    return rows;
  },

  /** The latest snow depth on the hour, with its change from the same hour a day earlier when that is measured. */
  async depth(station, now, io) {
    if (!validId(station?.id)) return null;
    const newest = blockOf(now - LAG);
    let last = null;
    for (const start of [newest, newest - BLOCK]) {
      const recs = await fetchBlock(station.id, start, start === newest, io);
      for (const [end, rec] of recs) if (end <= now && val(rec.snow) != null && (!last || end > last.end)) last = { end, cm: val(rec.snow) };
      if (last) break;
    }
    if (!last) return null;
    const dayBefore = last.end - 24 * HOUR;
    const old = (await fetchBlock(station.id, blockOf(dayBefore), false, io)).get(dayBefore);
    const before = old ? val(old.snow) : null;
    return { cm: last.cm, at: last.end, change24h: before == null ? null : last.cm - before };
  },
};
