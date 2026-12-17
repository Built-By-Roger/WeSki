// NOAA NCEI GHCN-Daily (Global Historical Climatology Network - Daily), through the NCEI Access Data Service,
// dataset daily-summaries (issue #555). https://www.ncei.noaa.gov/access/services/data/v1 — no token, no stated limit.
// Daily values only, worldwide: SNWD (snow depth, mm) and SNOW (new snow of the day, mm), asked with units=metric.
//
// Times. A value belongs to a calendar DATE ("2026-12-11"), the station's observation day, which ends at the
// observer's reading time (often 07:00 or 16:00 local for US co-op observers; the dataset does not give the zone in
// this answer). `at` is the end of that date in UTC: an approximation of up to about a day, stated here.
// Fields (nothing is filled in):
// - depth.cm: SNWD of the newest date within the last MAX_AGE_DAYS days (mm → cm).
// - depth.change24h: that SNWD minus the SNWD of the date before, or null when either is missing.
// - depth.newSnow24h: SNOW of the same date (mm → cm), or null when the station did not report it.
// No hourly rows: hourly() returns []. Data reach the archive days late (in December 2026 about five days, during
// NCEI's move to the cloud), so depth() is often null; it never reaches further back than MAX_AGE_DAYS.
// One request per depth() call, cached 6 hours (the dataset is updated about once a day).

import { HOUR } from './common.js';

const BASE = 'https://www.ncei.noaa.gov/access/services/data/v1';
const PUB = 'https://www.ncei.noaa.gov/pub/data/ghcn/daily';
const TTL = 6 * 3600;
export const MAX_AGE_DAYS = 3;
const DAY = 24 * HOUR;

const ymd = (ms) => new Date(ms).toISOString().slice(0, 10);
const num = (x) => {
  if (x == null || String(x).trim() === '') return null;
  const v = Number(String(x).trim());
  return Number.isFinite(v) ? v : null;
};
const r1 = (x) => Math.round(x * 10) / 10;

export function dataUrl(station, now) {
  const today = Math.floor(now / DAY) * DAY;
  const q = new URLSearchParams({
    dataset: 'daily-summaries', stations: station.id, dataTypes: 'SNOW,SNWD',
    startDate: ymd(today - (MAX_AGE_DAYS + 1) * DAY), endDate: ymd(today), format: 'json', units: 'metric',
  });
  return `${BASE}?${q}`;
}

/** Stations from ghcnd-stations.txt that report SNWD up to this year or last (ghcnd-inventory.txt). Node only. */
export function parseStations(stationsTxt, inventoryTxt, year) {
  const recent = new Set();
  for (const line of inventoryTxt.split('\n')) {
    if (line.slice(31, 35) !== 'SNWD') continue;
    if (+line.slice(41, 45) >= year - 1) recent.add(line.slice(0, 11).trim());
  }
  const out = [];
  for (const line of stationsTxt.split('\n')) {
    const id = line.slice(0, 11).trim();
    if (!recent.has(id) || !/^[A-Za-z0-9]{11}$/.test(id)) continue;
    const lat = num(line.slice(12, 20)), lon = num(line.slice(21, 30)), elev = num(line.slice(31, 37));
    if (lat == null || lon == null) continue;
    out.push({ id, name: line.slice(41, 71).trim(), lat, lon, alt: elev == null || elev <= -999 ? null : Math.round(elev), hourly: false, depth: true });
  }
  return out;
}

export const ghcn = {
  id: 'ghcn',
  label: 'NOAA NCEI GHCN-Daily',
  covers: () => true,
  provides: { hourly: false, depth: true },
  daily: true, // one value per UTC day: the app shows its date, not a time
  maxUrls: { hourly: 0, depth: 1 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 20, maxGapM: 400 },
  gridded: false,
  needsSecret: null,

  /** For the offline station builder: about 50 MB of text in two files. `io` is { text } or a fetchText function. */
  async listStations(io, now = Date.now()) {
    const text = typeof io === 'function' ? io : (url) => io.text(url, TTL);
    const [stations, inventory] = await Promise.all([text(`${PUB}/ghcnd-stations.txt`), text(`${PUB}/ghcnd-inventory.txt`)]);
    return parseStations(stations, inventory, new Date(now).getUTCFullYear());
  },

  async hourly() {
    return [];
  },

  async depth(station, now, io) {
    const body = await io.json(dataUrl(station, now), TTL);
    const byDate = new Map();
    for (const r of Array.isArray(body) ? body : []) {
      if (r?.STATION === station.id && typeof r.DATE === 'string') byDate.set(r.DATE.slice(0, 10), r);
    }
    const today = Math.floor(now / DAY) * DAY;
    for (let k = 0; k <= MAX_AGE_DAYS; k++) {
      const day = today - k * DAY;
      const r = byDate.get(ymd(day));
      const mm = num(r?.SNWD);
      if (mm == null || mm < 0) continue;
      const end = day + DAY;
      const before = num(byDate.get(ymd(day - DAY))?.SNWD);
      const snow = num(r.SNOW);
      return {
        cm: r1(mm / 10), at: end, change24h: before == null || before < 0 ? null : r1((mm - before) / 10),
        newSnow24h: snow == null || snow < 0 ? null : r1(snow / 10), date: ymd(day),
      };
    }
    return null;
  },
};
