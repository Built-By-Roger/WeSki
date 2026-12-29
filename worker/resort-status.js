import { LIVE_SOURCES, MTNPOWDER_IDS } from './resort-status-feeds.js';
import { count } from './usage.js';
import { assumedStatus } from '../src/forecast/status.js';
import LIFTRADAR_IDS from './liftradar-ids.json';

export { assumedStatus };

const UA = 'weski-build';
const FETCH_TIMEOUT_MS = 8000;
const FEED_TTL_S = 300;
const STALE_MS = 36 * 3600e3;
const ACTIVE = new Set(['open', 'delayed', 'open_to_mid_station_only']);
const HOLD_STATUS = { delayed: 'delayed', open_to_mid_station_only: 'partial' };
const GROOMED_WITHIN_MS = 24 * 3600e3;

const toMs = (s) => Date.parse(String(s || '').replace(/([+-]\d\d)(\d\d)$/, '$1:$2'));
const localDate = (s) => String(s || '').slice(0, 10);
const localMinutes = (s) => +String(s).slice(11, 13) * 60 + +String(s).slice(14, 16);

function clockMinutes(text) {
  const m = /^(\d{1,2}):(\d\d)\s*([AP]M)$/i.exec(String(text || '').trim());
  return m ? ((+m[1] % 12) + (m[3].toUpperCase() === 'PM' ? 12 : 0)) * 60 + +m[2] : null;
}

function scheduleMinutes(lifts) {
  const tally = new Map();
  for (const lift of lifts) {
    if (!lift.Hours || typeof lift.Hours !== 'object') continue;
    for (const day of Object.values(lift.Hours)) {
      const open = clockMinutes(day?.Open), close = clockMinutes(day?.Close);
      if (open == null || close == null || close <= open) continue;
      const key = `${open}-${close}`;
      tally.set(key, (tally.get(key) || 0) + 1);
    }
  }
  const [best] = [...tally].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  return best ? best[0].split('-').map(Number) : null;
}

/** The most common lift schedule across all lifts and weekdays, as whole local hours (`to` exclusive). One schedule for every day. */
export function publishedHours(lifts) {
  const schedule = scheduleMinutes(lifts);
  if (!schedule) return null;
  const from = Math.ceil(schedule[0] / 60), to = Math.floor(schedule[1] / 60);
  return to - from >= 1 ? { from, to } : null;
}

function seasonOf(lifts, closedToday) {
  if (!lifts.length) return null;
  const statuses = lifts.map((l) => l.StatusEnglish);
  if (statuses.some((s) => ACTIVE.has(s))) return { open: null, close: null, state: 'open' };
  if (statuses.every((s) => s === 'closed_for_season')) return { open: null, close: null, state: 'closed_for_season' };
  return closedToday ? { open: null, close: null, state: 'not_open' } : null;
}

const cmOf = (v) => (/^\d+(\.\d+)?$/.test(String(v ?? '').trim()) ? +v : null);

/**
 * The resort's own snow report (Score 2.0, docs/FORECAST_SCORING.md "Snow on the ground"): base and summit depth and new
 * snow in cm, with the report's local date, or null. "--" and missing values stay null. A base of 0 is kept as reported;
 * the engine treats it as not given, because a resort with runs open never has 0 cm on them.
 */
export function snowReport(report) {
  const b = report?.BaseArea, top = report?.SummitArea;
  const date = /^\d{4}-\d\d-\d\d/.test(String(report?.LastUpdate ?? '')) ? localDate(report.LastUpdate) : null;
  if (!date || !b) return null;
  const out = { date, baseCm: cmOf(b.BaseCm), summitCm: cmOf(top?.BaseCm), new24hCm: cmOf(b.Last24HoursCm), new48hCm: cmOf(b.Last48HoursCm), new72hCm: cmOf(b.Last72HoursCm), new7dCm: cmOf(b.Last7DaysCm) };
  return Object.entries(out).some(([k, v]) => k !== 'date' && v != null) ? out : null;
}

/** A mtnpowder.com resort feed, as the resort's own app reads it, into the status shape the forecast reads. */
export function normaliseMtnpowder(id, feed, now = Date.now()) {
  const generated = toMs(feed?.LastUpdate);
  if (!feed || !Array.isArray(feed.MountainAreas) || !Number.isFinite(generated)) return assumedStatus(id);
  const date = localDate(feed.LastUpdate);
  const lifts = feed.MountainAreas.flatMap((a) => a.Lifts || []);
  const trails = feed.MountainAreas.flatMap((a) => a.Trails || []);
  const newestLift = Math.max(...lifts.map((l) => toMs(l.UpdateDate)).filter(Number.isFinite), -Infinity);
  const settled = lifts.length > 0 && lifts.every((l) => l.StatusEnglish === 'closed_for_season');
  if (!settled && now - newestLift > STALE_MS) return assumedStatus(id);
  const schedule = scheduleMinutes(lifts);
  const minutes = localMinutes(feed.LastUpdate);
  const duringHours = !!schedule && minutes >= schedule[0] && minutes < schedule[1];
  const closedToday = duringHours && lifts.some((l) => l.StatusEnglish === 'closed' && localDate(l.UpdateDate) === date);
  const season = seasonOf(lifts, closedToday);
  const closed = feed.OperatingStatus === 'Closed' && season?.state === 'not_open';
  return {
    id,
    source: 'mtnpowder',
    fetchedAt: new Date(now).toISOString(),
    updatedAt: new Date(generated).toISOString(),
    hours: publishedHours(lifts),
    season,
    closures: closed ? { [date]: { code: 'closed.ops_report', params: [feed.Name], source: 'mtnpowder' } } : {},
    liftHolds: lifts
      .filter((l) => HOLD_STATUS[l.StatusEnglish] && localDate(l.UpdateDate) === date)
      .map((l) => ({ lift: l.Name, status: HOLD_STATUS[l.StatusEnglish], date, at: String(l.UpdateDate).slice(0, 16) })),
    grooming: trails
      .filter((t) => t.Grooming === 'Yes' && t.StatusEnglish === 'open' && generated - toMs(t.UpdateDate) <= GROOMED_WITHIN_MS && toMs(t.UpdateDate) <= generated)
      .map((t) => ({ trail: t.Name, at: String(t.UpdateDate).slice(0, 16) })),
    ...(snowReport(feed.SnowReport) ? { snow: snowReport(feed.SnowReport) } : {}),
    assumed: false,
  };
}

export async function cachedFeed(resortId) {
  const url = `https://mtnpowder.com/feed?resortId=${resortId}`;
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const key = new Request(url);
  const hit = cache && (await cache.match(key));
  if (hit) return hit.json();
  count('out:status');
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`resort feed ${res.status}`);
  const body = await res.text();
  const feed = JSON.parse(body);
  if (cache) await cache.put(key, new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${FEED_TTL_S}` } }));
  return feed;
}

/** The status for a resort id: the labelled assumed one when no live feed covers it. */
export async function resortStatus(id, { live = LIVE_SOURCES, fetchFeed = cachedFeed, now = Date.now() } = {}) {
  const feedId = Object.hasOwn(MTNPOWDER_IDS, id) ? MTNPOWDER_IDS[id] : null;
  if (!feedId || !live.includes('mtnpowder')) return assumedStatus(id);
  return normaliseMtnpowder(id, await fetchFeed(feedId), now);
}

// ---------- live lift and run status (#656, src/livestatus.js)
// The feed's own words for a lift or run, in the few states the app shows. Anything new falls back by its first word.
const ITEM_STATE = {
  open: 'open', groomers_choice: 'open',
  open_to_mid_station_only: 'partial', upper_open: 'partial', lower_open: 'partial',
  open_ski_ride_school_only: 'school', open_ski_school_only: 'school',
  delayed: 'hold', wind_closure: 'hold', mechanical_hold: 'hold', pending_mitigation: 'hold',
  expected: 'expected', scheduled: 'expected',
  closed: 'closed', closed_opens_tomorrow: 'closed', closed_race_in_progress: 'closed', work_in_progress: 'closed',
  closed_for_season: 'season',
};
const GROOMED = new Set(['Yes', 'First Shift', 'Second Shift', 'Nightly']);
export function itemState(raw) {
  const r = String(raw || '').toLowerCase();
  return ITEM_STATE[r] || (r.startsWith('closed') ? 'closed' : r.startsWith('open') ? 'partial' : 'unknown');
}
const noLive = (id) => ({ id, source: 'assumed', fetchedAt: null, updatedAt: null, local: null, lifts: [], trails: [], assumed: true });

/** Every lift and run the feed lists, with its state, its area and when the resort last changed it (resort time). */
export function normaliseLive(id, feed, now = Date.now()) {
  const generated = toMs(feed?.LastUpdate);
  if (!feed || !Array.isArray(feed.MountainAreas) || !Number.isFinite(generated)) return noLive(id);
  const lifts = feed.MountainAreas.flatMap((a) => (a.Lifts || []).map((l) => ({ ...l, area: a.Name })));
  const trails = feed.MountainAreas.flatMap((a) => (a.Trails || []).map((t) => ({ ...t, area: a.Name })));
  // as the forecast's status, a feed nobody has changed for 36 hours in season is not trusted; here a run's change
  // counts too, because a lift that stays open for days is not touched (Sugarbush's lifts, December 2026)
  const newest = Math.max(...[...lifts, ...trails].map((x) => toMs(x.UpdateDate)).filter(Number.isFinite), -Infinity);
  const settled = lifts.length > 0 && lifts.every((l) => l.StatusEnglish === 'closed_for_season');
  if (!lifts.length || (!settled && now - newest > STALE_MS)) return noLive(id);
  const at = (x) => (/^\d{4}-\d\d-\d\dT\d\d:\d\d/.test(String(x.UpdateDate || '')) ? String(x.UpdateDate).slice(0, 16) : null);
  const named = (x) => typeof x.Name === 'string' && x.Name.trim();
  return {
    id,
    source: 'mtnpowder',
    fetchedAt: new Date(now).toISOString(),
    updatedAt: new Date(generated).toISOString(),
    local: String(feed.LastUpdate).slice(0, 16),
    lifts: lifts.filter(named).map((l) => ({ name: l.Name.trim(), area: l.area || null, state: itemState(l.StatusEnglish), raw: l.StatusEnglish || null, at: at(l) })),
    trails: trails.filter(named).map((t) => ({
      name: t.Name.trim(), area: t.area || null, state: itemState(t.StatusEnglish), raw: t.StatusEnglish || null, at: at(t),
      groomed: GROOMED.has(t.Grooming) && itemState(t.StatusEnglish) !== 'season' && generated - toMs(t.UpdateDate) <= GROOMED_WITHIN_MS && toMs(t.UpdateDate) <= generated,
    })),
    assumed: false,
  };
}

// ---------- LiftRadar (liftradar.eu, CC BY 4.0): European mountains, read three times a day by LiftRadar
const LIFTRADAR = 'https://liftradar.eu';
const LIFTRADAR_TTL_S = 3600;   // LiftRadar asks for at most one read of a file an hour; its data changes 3 times a day
const LR_STATE = { open: 'open', closed: 'closed', preparation: 'closed', unknown: 'unknown' };
const LR_KEY = /^[a-z]{2}\/[a-z0-9-]{1,60}$/;
const titleOf = (key) => key.split('/')[1].split('-').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ');
const httpsUrl = (u) => (typeof u === 'string' && /^https:\/\/[^\s"<>]+$/.test(u) ? u : null);

/** One LiftRadar resort's list of every lift and run, kept an hour in Cloudflare's cache and shared by everyone. */
export async function cachedLiftRadar(key) {
  if (!LR_KEY.test(key)) throw new Error('bad LiftRadar key');
  const url = `${LIFTRADAR}/json/${key}.details.json`;
  const cache = typeof caches !== 'undefined' ? caches.default : null;
  const req = new Request(url);
  const hit = cache && (await cache.match(req));
  if (hit) return hit.json();
  count('out:status');
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'application/json' }, signal: AbortSignal.timeout(FETCH_TIMEOUT_MS) });
  if (!res.ok) throw new Error(`LiftRadar ${res.status}`);
  const body = await res.text();
  const data = JSON.parse(body);
  if (cache) await cache.put(req, new Response(body, { headers: { 'content-type': 'application/json', 'cache-control': `public, max-age=${LIFTRADAR_TTL_S}` } }));
  return data;
}

/**
 * Our mountain's lifts and runs from one or more LiftRadar files (a linked area can have several), in the same shape as
 * normaliseLive. `files` is [{ key, data }], a failed file left out. Each list's own report time decides whether it is
 * stale and left out (36 hours, as for mtnpowder). Many lists give no report time: for those only the time LiftRadar
 * read them is known, and `readOnly` tells the app to say so; LiftRadar's "preparation" (being got ready, not running) counts as closed.
 */
export function normaliseLiftRadar(id, files, now = Date.now()) {
  const good = files.filter((f) => f.data && Array.isArray(f.data.lifts) && f.data.lifts.length
    && now - Date.parse(f.data.updated_at || f.data.fetched_at) <= STALE_MS);
  if (!good.length) return noLive(id);
  const readOnly = good.some((f) => !f.data.updated_at);
  const newest = Math.max(...good.map((f) => Date.parse((readOnly && f.data.fetched_at) || f.data.updated_at)));
  const named = (x) => typeof x?.name === 'string' && x.name.trim();
  const item = (x, area, at) => ({ name: x.name.trim(), area, state: LR_STATE[x.status] || 'unknown', raw: typeof x.status === 'string' ? x.status : null, at });
  const lifts = [], trails = [], credit = [{ name: 'LiftRadar', url: `${LIFTRADAR}/` }];
  for (const { key, data } of good) {
    const area = titleOf(key);   // always named: a linked area may be only partly covered (Méribel without Courchevel)
    const at = String(data.updated_at || '').slice(0, 16) || null;
    for (const l of data.lifts.filter(named)) lifts.push({ ...item(l, area, at), type: typeof l.type === 'string' ? l.type : null });
    for (const r of (data.slopes || []).filter(named)) trails.push({ ...item(r, area, at), groomed: false });
    const src = httpsUrl(data.source);
    if (src && !credit.some((c) => c.url === src)) credit.push({ name: new URL(src).hostname.replace(/^www\./, ''), url: src });
  }
  // a list with no report in it (names from OpenStreetMap, or a resort that has not opened): not "0 of 12 lifts open"
  if (![...lifts, ...trails].some((x) => x.state !== 'unknown')) return noLive(id);
  return { id, source: 'liftradar', fetchedAt: new Date(now).toISOString(), updatedAt: new Date(newest).toISOString(), local: null, ...(readOnly ? { readOnly } : {}), lifts, trails, credit, assumed: false };
}

async function liftRadarStatus(id, keys, fetchLR, now) {
  const files = await Promise.all(keys.map(async (key) => { try { return { key, data: await fetchLR(key) }; } catch { return { key, data: null }; } }));
  if (files.every((f) => !f.data)) throw new Error('LiftRadar did not answer');
  return normaliseLiftRadar(id, files, now);
}

/** GET /api/lift-status/<id>: from the same cached feed as the forecast's status, so no extra request goes out. */
export async function liftStatusResponse(id, { live = LIVE_SOURCES, fetchFeed = cachedFeed, fetchLR = cachedLiftRadar, lrIds = LIFTRADAR_IDS, now = Date.now() } = {}) {
  const headers = { 'content-type': 'application/json' };
  const feedId = Object.hasOwn(MTNPOWDER_IDS, id) ? MTNPOWDER_IDS[id] : null;
  const lrKeys = Object.hasOwn(lrIds, id) ? lrIds[id] : null;
  try {
    const body = feedId && live.includes('mtnpowder') ? normaliseLive(id, await fetchFeed(feedId), now)
      : lrKeys && live.includes('liftradar') ? await liftRadarStatus(id, lrKeys, fetchLR, now)
        : noLive(id);
    return new Response(JSON.stringify(body), { headers: { ...headers, 'cache-control': `public, max-age=${FEED_TTL_S}` } });
  } catch {
    return new Response(JSON.stringify({ error: 'The resort status service did not answer.' }), { status: 502, headers: { ...headers, 'cache-control': 'no-store' } });
  }
}

/** GET /api/resort-status/<id> as a Response; a failed feed is a 502 and is never cached. */
export async function statusResponse(id, deps) {
  const headers = { 'content-type': 'application/json' };
  try {
    return new Response(JSON.stringify(await resortStatus(id, deps)), { headers: { ...headers, 'cache-control': `public, max-age=${FEED_TTL_S}` } });
  } catch {
    return new Response(JSON.stringify({ error: 'The resort status service did not answer.' }), { status: 502, headers: { ...headers, 'cache-control': 'no-store' } });
  }
}
