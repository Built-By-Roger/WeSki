// Measured weather from Environment and Climate Change Canada's own automatic stations (SWOB-ML, issue #555), through
// the MSC GeoMet OGC API at https://api.weather.gc.ca (collections `swob-realtime` and `swob-stations`).
//
// Licence: ECCC Data Servers End-use Licence (https://eccc-msc.github.io/open-data/licence/readme_en/), which allows
// commercial use. Credit: "Data Source: Environment and Climate Change Canada", with a link to the licence.
// Only stations whose data provider is MSC (ECCC itself) are used. SWOB also carries NAV CANADA and partner networks
// (provinces, BC Hydro, Parks Canada); their records say "All rights reserved" in their own attribution notice, so they
// are left out until the owner decides otherwise.
//
// Time stamping: a SWOB record's `date_tm-value` is the end of the hour it sums up ("pst1hr" = the past hour), so the
// record at E fills the row whose hour starts at E - 1 h. One hourly record per station per hour (`_is-minutely_obs`
// false); the minutely records are not asked for. The collection holds about the last 30 days.
//
// Fields, per hour [ms, ms + 1 h), from the record at ms + 1 h:
// - t: `avg_air_temp_pst1hr` (mean of the hour), else `air_temp` (at the end of the hour); °C.
// - snow, rain: `pcpn_amt_pst1hr` (mm, weighing gauge, the past hour) split by splitPrecip at the station's own
//   temperature. Stations without hourly precipitation (no such field) leave both null.
// - wind: `avg_wnd_spd_10m_pst1hr` (mean of the hour), else `avg_wnd_spd_10m_pst10mts`; km/h → m/s.
// - gust: `max_wnd_spd_10m_pst1hr` (highest wind speed in the hour), else `max_wnd_gst_spd_10m_pst10mts`; km/h → m/s.
// - vis: `vis` (km → m), only some staffed or airport stations have it.
// - depth: `avg_snw_dpth_pst5mts` (ultrasonic sensor, mean of the last 5 minutes), else `snw_dpth`; cm. The sensor
//   reads −1 or −2 on bare ground: values from −5 to 0 are bare ground (0); lower values are a fault and stay null.
// - code: null (these stations do not report present weather in the hourly record).
//
// Requests: hourly() asks once (up to 3 with paging, never more); depth() asks the same URL, so it is a cache hit
// when hourly() ran in the same hour. TTL 30 min: the stations report once an hour, a few minutes after it. No numeric
// rate limit is published for api.weather.gc.ca; the cache keeps it to about two requests per station per hour.

import { inCanada } from '../weather-util.js';
import { HOUR, historyWindow, hourOf, measuredRow, splitPrecip } from './common.js';

const API = 'https://api.weather.gc.ca/collections';
const TTL = 1800;
const KMH = 1 / 3.6;
const PROPS = [
  'date_tm-value', 'air_temp', 'avg_air_temp_pst1hr', 'pcpn_amt_pst1hr', 'avg_wnd_spd_10m_pst1hr', 'avg_wnd_spd_10m_pst10mts',
  'max_wnd_spd_10m_pst1hr', 'max_wnd_gst_spd_10m_pst10mts', 'vis', 'avg_snw_dpth_pst5mts', 'snw_dpth',
];
const MAX_PAGES = 3;

const iso = (ms) => new Date(ms).toISOString().replace('.000Z', 'Z');
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const first = (...vals) => vals.map(num).find((v) => v != null) ?? null;
const kmh = (v) => (v == null ? null : v * KMH);
function snowDepth(p) {
  const v = first(p['avg_snw_dpth_pst5mts'], p['snw_dpth']);
  if (v == null || v < -5) return null;
  return Math.max(0, v);
}

/** The URL of a station's hourly records ending in (from, to + 1 h], oldest first. */
export function swobUrl(stationId, from, to) {
  const q = new URLSearchParams({
    f: 'json', 'msc_id-value': stationId, '_is-minutely_obs-value': 'false',
    datetime: `${iso(from + HOUR)}/${iso(to + HOUR)}`, sortby: 'date_tm-value', limit: '150', properties: PROPS.join(','),
  });
  return `${API}/swob-realtime/items?${q}`;
}

/** Hour start (ms) → record properties, for the records of one station; a later record for the same hour wins. */
async function fetchRecords(stationId, now, io) {
  const { from, to } = historyWindow(now);
  const byHour = new Map();
  let url = swobUrl(stationId, from, to);
  for (let page = 0; url && page < MAX_PAGES; page++) {
    let body;
    try { body = await io.json(url, TTL); } catch { break; }
    const feats = Array.isArray(body?.features) ? body.features : [];
    for (const f of feats) {
      const p = f?.properties;
      const end = Date.parse(p?.['date_tm-value']);
      if (!p || !Number.isFinite(end)) continue;
      const ms = hourOf(end) === end ? end - HOUR : null; // hourly records sit on the hour; anything else is skipped
      if (ms == null || ms < from || ms > to) continue;
      byHour.set(ms, p);
    }
    const next = (body?.links ?? []).find((l) => l?.rel === 'next')?.href;
    url = feats.length && Number(body?.numberMatched) > byHour.size && typeof next === 'string' && next.startsWith(API) ? next : null;
  }
  return byHour;
}

export const swob = {
  id: 'swob',
  label: 'Environment and Climate Change Canada',
  covers: (lat, lon) => inCanada(lat, lon),
  provides: { hourly: true, depth: true },
  maxUrls: { hourly: 3, depth: 3 }, // addresses one call may ask for at most (the request budget, worker/obs/index.js)
  window: { maxKm: 20, maxGapM: 400 },
  gridded: false,
  needsSecret: null,

  /**
   * Every MSC station in Canada with coordinates and height (`swob-stations`), marked by what it reported in one recent
   * hour of `swob-realtime` (asked in four longitude bands): `hourly` when it gave a temperature or an hourly
   * precipitation, `depth` when it gave a snow depth. 5 requests. `io` is { json } or a fetchText function.
   */
  async listStations(io, now = Date.now()) {
    const getJson = typeof io === 'function' ? async (u) => JSON.parse(await io(u)) : (u) => io.json(u, TTL);
    const list = await getJson(`${API}/swob-stations/items?f=json&limit=3000`);
    const hour = hourOf(now) - 2 * HOUR;
    const seen = new Map();
    for (const [w, e] of [[-141, -120], [-120, -100], [-100, -80], [-80, -52]]) {
      const q = new URLSearchParams({
        f: 'json', bbox: `${w},41.5,${e},84`, '_is-minutely_obs-value': 'false', datetime: `${iso(hour)}/${iso(hour)}`, limit: '3000',
        properties: 'msc_id-value,data_pvdr-value,air_temp,pcpn_amt_pst1hr,avg_snw_dpth_pst5mts,snw_dpth',
      });
      const body = await getJson(`${API}/swob-realtime/items?${q}`);
      for (const f of body?.features ?? []) {
        const p = f?.properties ?? {};
        const id = p['msc_id-value'];
        if (!id) continue;
        const s = seen.get(id) ?? { hourly: false, depth: false };
        s.hourly ||= num(p.air_temp) != null || num(p.pcpn_amt_pst1hr) != null;
        s.depth ||= snowDepth(p) != null;
        seen.set(id, s);
      }
    }
    const out = [];
    for (const f of list?.features ?? []) {
      const p = f?.properties ?? {};
      const [lon, lat, alt] = f?.geometry?.coordinates ?? [];
      const id = String(p.msc_id ?? f.id ?? '');
      if (p.data_provider !== 'MSC' || !/^[A-Za-z0-9:_.-]{1,40}$/.test(id) || ![lat, lon, alt].every(Number.isFinite)) continue;
      const s = seen.get(id) ?? { hourly: false, depth: false };
      out.push({ id, name: p.name ?? id, lat, lon, alt: Math.round(alt), hourly: s.hourly, depth: s.depth });
    }
    return out;
  },

  async hourly(station, site, now, io) {
    const recs = await fetchRecords(station.id, now, io);
    const rows = [];
    for (const ms of [...recs.keys()].sort((a, b) => a - b)) {
      const p = recs.get(ms);
      const t = first(p['avg_air_temp_pst1hr'], p['air_temp']);
      const { snow, rain } = splitPrecip(num(p['pcpn_amt_pst1hr']), t);
      const visKm = num(p.vis);
      const row = measuredRow({
        ms, t, snow, rain,
        wind: kmh(first(p['avg_wnd_spd_10m_pst1hr'], p['avg_wnd_spd_10m_pst10mts'])),
        gust: kmh(first(p['max_wnd_spd_10m_pst1hr'], p['max_wnd_gst_spd_10m_pst10mts'])),
        vis: visKm == null ? null : visKm * 1000,
        depth: snowDepth(p), issued: ms + HOUR,
      }, swob.id, station, site);
      if (row) rows.push(row);
    }
    return rows;
  },

  /** The latest snow depth in the history window, and its change over 24 h when the record 24 h earlier has one. */
  async depth(station, now, io) {
    const recs = await fetchRecords(station.id, now, io);
    const hours = [...recs.keys()].filter((ms) => snowDepth(recs.get(ms)) != null).sort((a, b) => b - a);
    if (!hours.length) return null;
    const last = hours[0], cm = snowDepth(recs.get(last));
    const before = recs.has(last - 24 * HOUR) ? snowDepth(recs.get(last - 24 * HOUR)) : null;
    return { cm, at: last + HOUR, change24h: before == null ? null : Math.round((cm - before) * 10) / 10 };
  },
};
