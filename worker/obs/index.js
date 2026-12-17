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
  maxUrls: { hourly: 3, depth: 0 }, // the point, its station list, the observations (worker/observations.js)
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
const SITE_KEY = { summit: 's', base: 'b', mid: 'm' };
const DEPTH_SITES = ['summit', 'mid', 'base'];

const enabled = (a, env) => !a.needsSecret || Boolean(env?.[a.needsSecret]);

/** A station of the table as the adapters take it, with its distance and height gap to the site. */
function stationOf(ref) {
  const [key, km, gap] = ref;
  const s = STATIONS[key];
  if (!s) return null;
  const [lat, lon, alt, name, extra] = s;
  return { ...extra, id: key.slice(key.indexOf(':') + 1), name, lat, lon, alt, km, gap, hourly: true, depth: true };
}

/** Halfway between base and summit (m). */
export const midHeight = (place) => Math.round((place.top + place.base) / 2);

/** Which sources a site asks, best first: the table's stations, then the gridded sources that cover the place. */
export function plan(listed, site, env, kind = 'hourly') {
  const { place } = listed;
  const at = site === 'summit' ? { lat: place.lat, lon: place.lon, alt: place.top }
    : site === 'mid' ? { lat: (place.lat + place.blat) / 2, lon: (place.lon + place.blon) / 2, alt: midHeight(place) }
      : { lat: place.blat, lon: place.blon, alt: place.base };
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
 * Subrequests one address can cost on the free plan: on a cold cache a cachedJson/cachedText call is cache.match, the
 * fetch and cache.put, and Cloudflare counts all three. A warm call costs one; the budget always assumes the cold case.
 */
export const COST_PER_URL = 3;
/** What /api/history may spend on outside sources. With the resort lookup (3), the store (1) and the usage counter's
 * occasional write (1) a cold call stays at 39 of the free plan's 50 subrequests. */
export const HISTORY_BUDGET = 34;

/**
 * The io the adapters get, metered: every address counts COST_PER_URL against the call's budget, the same address asked
 * twice in one call (hourly, then depth, of the same station) is asked once and counts once, and an address past the
 * budget is refused (the adapter fails, which is "not measured", never a guess). `reserve(n)` sets aside n addresses
 * before a source is asked, so a source with several addresses (AMeDAS: three blocks) either fits whole or is skipped;
 * `release()` gives back what it did not use. A depth call is not strict: it gets what is left, because its addresses are
 * mostly the ones its station's hourly call already asked (free), and an address that does not fit fails it cleanly.
 */
export function meteredIo(io, budget) {
  const memo = new Map();
  let spent = 0, held = 0;
  const ask = (kind, lane) => (url, ttl, headers, opts) => {
    const key = `${kind} ${url} ${JSON.stringify(headers ?? {})}`;
    if (memo.has(key)) return memo.get(key);
    if (lane) {
      if (lane.left < COST_PER_URL) return Promise.reject(new Error('request budget spent'));
      lane.left -= COST_PER_URL;
      held -= COST_PER_URL;
    } else if (spent + held + COST_PER_URL > budget) return Promise.reject(new Error('request budget spent'));
    spent += COST_PER_URL;
    const p = io[kind](url, ttl, headers, opts);
    memo.set(key, p);
    return p;
  };
  return {
    get spent() { return spent; },
    /** A lane of n addresses for one source call, or null when they do not fit. */
    reserve(n, { strict = true } = {}) {
      const free = budget - spent - held;
      const cost = strict ? n * COST_PER_URL : Math.min(n * COST_PER_URL, Math.max(0, free - (free % COST_PER_URL)));
      if (cost > free) return null;
      held += cost;
      const lane = { left: cost };
      return {
        io: { json: ask('json', lane), text: ask('text', lane), env: io.env },
        release() { held -= lane.left; lane.left = 0; },
      };
    },
  };
}

  /**
/**
 * Which sources may give the snow depth, in the order they are asked (owner and controller, 2026-12-17):
 * - only a station at or above the resort's base height, never one below it (a valley station's 0 cm says nothing of
 *   the slopes), and its number is never adjusted for height;
 * - among those, one at or above mid-mountain (halfway between base and summit) first, else the best one above the
 *   base, in the order of the table (summit, mid-mountain, base; sources in ORDER);
 * - an analysis labelled as one (SNOWGRID, at the summit or the base) only when no station gave a depth.
 */
export function depthChoices(listed, env) {
  const baseAlt = listed.place?.base;
  const mid = Number.isFinite(listed.place?.top) && Number.isFinite(baseAlt) ? midHeight(listed.place) : null;
  const highEnough = (p) => Number.isFinite(p.station?.alt) && Number.isFinite(baseAlt) && p.station.alt >= baseAlt;
  const all = DEPTH_SITES.flatMap((siteName) => plan(listed, siteName, env, 'depth').map((p) => ({ ...p, siteName })));
  const seen = new Set();
  const stations = all.filter((p) => !p.adapter.gridded && highEnough(p)).filter((p) => {
    const key = `${p.adapter.id}:${p.station.id}`;
    return seen.has(key) ? false : (seen.add(key), true);
  });
  const upper = (p) => mid != null && p.station.alt >= mid;
  return [...stations.filter(upper), ...stations.filter((p) => !upper(p)), ...all.filter((p) => p.adapter.gridded && p.siteName !== 'mid')];
}

/**
 * What the outside sources measured for a listed resort: per site the combined hourly rows of the last 96 hours, and the
 * snow depth of the best station (the summit's first, else the base's). Requests stay within `budget` subrequests: each
 * source is asked only when all the addresses it may need (its `maxUrls`) still fit, at COST_PER_URL each.
 */
export async function measuredFor(env, listed, now = Date.now(), { io = { json: cachedJson, text: cachedText, env }, budget = HISTORY_BUDGET } = {}) {
  const meter = meteredIo(io, budget);
  const call = async (adapter, kind, run) => {
    const lane = meter.reserve(adapter.maxUrls?.[kind] ?? 1, { strict: kind === 'hourly' });
    if (!lane) return { skipped: true };
    try {
      return { value: await attempt(adapter.id, () => run(lane.io)) };
    } finally {
      lane.release();
    }
  };
  const { from, to } = historyWindow(now);
  const used = new Set();
  const out = { summit: [], base: [], depth: null, sources: [] };
  // the best source of each site is reserved before any site's second one, so a tight budget drops a second opinion first
  const picked = SITES.map((site) => plan(listed, site, env, 'hourly').slice(0, MAX_HOURLY));
  const pending = SITES.map(() => []);
  for (let rank = 0; rank < MAX_HOURLY; rank++) {
    SITES.forEach((_, i) => {
      const p = picked[i][rank];
      if (p) pending[i].push(call(p.adapter, 'hourly', (lane) => p.adapter.hourly(p.station, p.site, now, lane)).then((g) => ({ p, g })));
    });
  }
  await Promise.all(SITES.map(async (site, i) => {
    const got = await Promise.all(pending[i]);
    const rows = got.map(({ g }) => (g.value ?? []).filter((r) => r.ms >= from && r.ms <= to));
    got.forEach(({ p }, k) => { if (rows[k].length) used.add(p.adapter.id); });
    out[site] = combine(rows);
  }));
  const depthPlan = depthChoices(listed, env);
  for (const p of depthPlan) {
    if (out.depth) break;
    const got = await call(p.adapter, 'depth', (lane) => p.adapter.depth(p.station, now, lane));
    if (got.skipped) continue; // a source with fewer addresses may still fit
    const d = got.value;
    if (!d || !Number.isFinite(d.cm)) continue;
    out.depth = {
      cm: Math.round(d.cm), at: d.at, daily: !!p.adapter.daily, change24h: d.change24h ?? null, newSnow24h: d.newSnow24h ?? null, analysis: !!d.analysis,
      source: p.adapter.id, label: p.adapter.label, station: p.adapter.gridded ? null : p.station.name ?? null,
      km: p.adapter.gridded ? null : p.station.km ?? null, alt: Number.isFinite(p.station.alt) ? Math.round(p.station.alt) : null, site: p.siteName,
    };
    used.add(p.adapter.id);
  }
  out.sources = [...used];
  out.requests = meter.spent;
  return out;
}

export { HOUR };
