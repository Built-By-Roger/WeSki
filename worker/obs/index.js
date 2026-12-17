// Measured history and snow depth from outside sources, asked per place and kept only in Cloudflare's cache (issue #555).
// The stations of every catalog resort are chosen offline (tools/build_obs_stations.mjs → worker/obs-stations.js), so a
// call only fetches data: at most MAX_HOURLY sources per site and one snow depth source per resort.
import { cachedJson, cachedText, codeFrom, windChill } from '../weather-util.js';
import { siteObservations } from '../observations.js';
import { RESORT_STATIONS, STATIONS } from '../obs-stations.js';
import { HOUR, historyWindow } from './common.js';
import { GRIDDED_ADAPTERS, ORDER, STATION_ADAPTERS } from './list.js';
import { inUS } from '../weather-util.js';

/** The NWS stations as a measured source with no station table: worker/observations.js picks the station per site. */
export const nwsObs = {
  id: 'nws-obs',
  label: 'US National Weather Service stations',
  covers: (lat, lon) => inUS(lat, lon),
  provides: { hourly: true, depth: false },
  gridded: true,
  needsSecret: null,
  async hourly(site, _s, now, io) {
    const { station, rows } = await siteObservations(site, now, io?.json);
    return rows.map((r) => ({ ...r, km: station?.km == null ? null : Math.round(station.km * 10) / 10, gap: null }));
  },
  async depth() { return null; },
};

/**
 * Best first. Mountain stations (SNOTEL, IMIS) come before valley networks, measurements before analyses, and an analysis
 * that answers for any point (INCA) last among the hourly ones of its country.
 */
export const OBS_ADAPTERS = ORDER.map((id) => [nwsObs, ...Object.values(GRIDDED_ADAPTERS), ...STATION_ADAPTERS].find((a) => a.id === id));
export const MAX_HOURLY = 2;
export const SITES = ['summit', 'base'];
const SITE_KEY = { summit: 's', base: 'b' };

const enabled = (a, env) => !a.needsSecret || Boolean(env?.[a.needsSecret]);

/** A station of the table as the adapters take it, with its distance and height gap to the site. */
function stationOf(ref) {
  const [key, km, gap] = ref;
  const s = STATIONS[key];
  if (!s) return null;
  const [lat, lon, alt, name, extra] = s;
  return { ...extra, id: key.slice(key.indexOf(':') + 1), name, lat, lon, alt, km, gap, hourly: true, depth: true };
}

/** Which sources a site asks, best first: the table's stations, then the gridded sources that cover the place. */
export function plan(listed, site, env, kind = 'hourly') {
  const { place } = listed;
  const at = site === 'summit' ? { lat: place.lat, lon: place.lon, alt: place.top } : { lat: place.blat, lon: place.blon, alt: place.base };
  const table = RESORT_STATIONS[listed.id]?.[SITE_KEY[site]]?.[kind === 'hourly' ? 'h' : 'd'] ?? [];
  const out = [];
  for (const a of OBS_ADAPTERS) {
    if (!a.provides?.[kind] || !enabled(a, env)) continue;
    if (a.gridded) {
      if (a.covers(at.lat, at.lon)) out.push({ adapter: a, station: { id: a.id, ...at, km: 0, gap: 0 }, site: at });
      continue;
    }
    const ref = table.find((r) => r[0].startsWith(`${a.id}:`));
    const station = ref && stationOf(ref);
    if (station) out.push({ adapter: a, station, site: at });
  }
  return out;
}

const FIELDS = ['t', 'snow', 'rain', 'wind', 'gust', 'vis', 'code'];

/**
 * One row per hour from the measured rows of several sources, best source first: each field comes from the best source
 * that measured it. `fieldSrc` says which source gave which field; `snowMeasured` is true when the hour's snowfall was
 * measured (only those hours count as measured for confidence).
 */
export function combine(sources) {
  const byHour = new Map();
  for (const rows of sources) {
    for (const r of rows ?? []) {
      const row = byHour.get(r.ms) ?? { ms: r.ms, fieldSrc: {}, issued: r.issued };
      for (const f of FIELDS) {
        if (row.fieldSrc[f] || r[f] == null) continue;
        row[f] = f === 'code' ? r[f] : Math.round(r[f] * 100) / 100;
        row.fieldSrc[f] = r.src;
        if (f === 't') { row.km = r.km; row.gap = r.gap; row.model = r.model; }
      }
      if (row.depth == null && r.depth != null) row.depth = r.depth;
      byHour.set(r.ms, row);
    }
  }
  return [...byHour.values()].sort((a, b) => a.ms - b.ms).map((r) => ({
    ...r,
    feels: r.t == null ? null : r.wind == null ? r.t : windChill(r.t, r.wind),
    snowMeasured: r.snow != null,
    src: [...new Set(Object.values(r.fieldSrc))].join('+'),
  }));
}

/**
 * Measured hours laid over a site's history rows (from the resort's store, or none): a measured field replaces the
 * forecast's, fields nobody measured keep the forecast's value. The weather code follows the measured precipitation
 * when there is one: wet hours get the code of what fell; a dry measured hour keeps the forecast's code only when that
 * code had no precipitation in it, else it becomes unknown (null), because the sky was not measured.
 */
export function overlay(rows, measured) {
  const byHour = new Map((rows ?? []).map((r) => [r.ms, { ...r }]));
  for (const m of measured) {
    const old = byHour.get(m.ms);
    const out = old ? { ...old } : { ms: m.ms, t: null, feels: null, snow: null, wind: null, gust: null, vis: null, code: null, issued: m.issued, src: null, model: null };
    for (const f of FIELDS) if (m[f] != null) out[f] = m[f];
    if (m.t != null || m.wind != null) out.feels = out.t == null ? null : out.wind == null ? out.t : windChill(out.t, out.wind);
    if (m.code == null && (m.snow != null || m.rain != null)) {
      const wet = (m.snow ?? 0) > 0.05 || (m.rain ?? 0) > 0.1;
      out.code = wet ? codeFrom({ snowCm: m.snow ?? 0, rainMm: m.rain ?? 0 }) : old?.code != null && old.code < 45 ? old.code : null;
    }
    out.measured = { ...m.fieldSrc };
    out.snowMeasured = m.snowMeasured;
    out.src = old?.src && old.src !== m.src ? `${m.src}+${old.src}` : m.src;
    out.model = m.model ?? out.model;
    byHour.set(m.ms, out);
  }
  return [...byHour.values()].sort((a, b) => a.ms - b.ms);
}

async function attempt(label, fn) {
  try {
    return await fn();
  } catch (e) {
    console.error('measured source failed', { source: label, message: e.message });
    return null;
  }
}

/**
 * What the outside sources measured for a listed resort: per site the combined hourly rows of the last 96 hours, and the
 * snow depth of the best station (the summit's first, else the base's). Requests stay within `budget` (each source
 * call counts what its adapter may make, 3 at most; NWS stations 3).
 */
export async function measuredFor(env, listed, now = Date.now(), { io = { json: cachedJson, text: cachedText, env }, budget = 24 } = {}) {
  let spent = 0;
  const take = (n) => (spent + n <= budget ? ((spent += n), true) : false);
  const { from, to } = historyWindow(now);
  const used = new Set();
  const out = { summit: [], base: [], depth: null, sources: [] };
  await Promise.all(SITES.map(async (site) => {
    const picked = plan(listed, site, env, 'hourly').slice(0, MAX_HOURLY).filter(() => take(3));
    const got = await Promise.all(picked.map(({ adapter: a, station, site: at }) => attempt(a.id, () => a.hourly(station, at, now, io))));
    const rows = got.map((g) => (g ?? []).filter((r) => r.ms >= from && r.ms <= to));
    picked.forEach((p, i) => { if (rows[i].length) used.add(p.adapter.id); });
    out[site] = combine(rows);
  }));
  // a station's reading at the summit or the base before any analysis (SNOWGRID answers for every point but is a model)
  const depthPlan = SITES.flatMap((siteName) => plan(listed, siteName, env, 'depth').map((p) => ({ ...p, siteName })));
  for (const p of [...depthPlan.filter((x) => !x.adapter.gridded), ...depthPlan.filter((x) => x.adapter.gridded)]) {
    if (out.depth || !take(3)) break;
    const d = await attempt(p.adapter.id, () => p.adapter.depth(p.station, now, io));
    if (!d || !Number.isFinite(d.cm)) continue;
    out.depth = {
      cm: Math.round(d.cm), at: d.at, change24h: d.change24h ?? null, newSnow24h: d.newSnow24h ?? null, analysis: !!d.analysis,
      source: p.adapter.id, label: p.adapter.label, station: p.adapter.gridded ? null : p.station.name ?? null,
      km: p.adapter.gridded ? null : p.station.km ?? null, alt: Number.isFinite(p.station.alt) ? Math.round(p.station.alt) : null, site: p.siteName,
    };
    used.add(p.adapter.id);
  }
  out.sources = [...used];
  out.requests = spent;
  return out;
}

export { HOUR };
