// What a phone without a SkiWithMe Pass may see (owners' decisions, 2026-12-29 and 2026-12-31; see docs/PAID_TIER.md).
// Pure rules, no page or storage access, so they can be unit tested (tests/passrules.test.js).
// `pass` is acct.hasPass(): true while PAYWALL is off, false with "Simulate free tier" on.

/** The free Forecast: this many days, today included, for any mountain, one at a time. */
export const FREE_FORECAST_DAYS = 6;

/** Local calendar date (YYYY-MM-DD) of a time on this phone. */
export const localDay = (ms) => {
  const d = new Date(ms);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/**
 * Forecast access. With a pass: everything. Without: one mountain at a time (the one chosen, else the one you are at, else the first on your list),
 * its first FREE_FORECAST_DAYS days, no calendar of several mountains, no trip planner.
 */
export function forecastAccess(pass) {
  return pass
    ? { full: true, days: Infinity, mountains: Infinity, trip: true, calendar: true }
    : { full: false, days: FREE_FORECAST_DAYS, mountains: 1, trip: false, calendar: false };
}

/**
 * Does this Forecast button need a pass? shown: mountains in the Forecast now (your list plus the one you are at);
 * listed: mountains on your list. Without a pass: no trip planner (no button since 2026-12-30), no powder alerts, no sorting by day, no second mountain.
 */
export function forecastActionPaid(act, pass, { shown = 0, listed = 0 } = {}) {
  const can = forecastAccess(pass);
  if (can.full) return false;
  if (act === 'fc-upsell') return true;
  if ((act === 'fc-trip' && !can.trip) || act === 'fc-powder' || act === 'fc-bell') return true;
  if ((act === 'fc-sort' || act === 'fc-unsort') && !can.calendar) return true;
  if ((act === 'fc-add' || act === 'fc-doadd') && shown >= can.mountains) return true;
  if (act === 'fc-keep' && listed >= can.mountains) return true;
  return false;
}

/** The one mountain the free Forecast shows now: the one chosen, else the one you are at, else the first on your list (or null). */
export function tasteResort(here, list, pick = null) {
  return pick || here || list?.[0] || null;
}

/** The dates the free Forecast shows: the first FREE_FORECAST_DAYS of the forecast's days from today on. */
export function tasteDates(dates, today) {
  const from = today ? dates.filter((d) => d >= today) : dates;
  return from.slice(0, FREE_FORECAST_DAYS);
}

/** May this day of the forecast be opened? */
export function forecastDayOpen(pass, dates, date, today) {
  return pass || tasteDates(dates, today).includes(date);
}

/** A mountain's directions data: free for everyone, no account needed (owner, 2026-12-31). */
export const graphUrl = (id) => `/data/${id}/graph.json`;

/** Do these directions lead to a friend in the group or to its meeting point? target: S.nav.target */
export const groupRoute = (target, inGroup) => !!inGroup && ['meet', 'friend'].includes(target?.type);

/**
 * May directions be spoken? With a pass: always. Without: only to a friend or the meeting point, in a group whose
 * creator has a pass (`groupVoice`, the server's answer to voiceRequest). What the screen shows is never locked.
 */
export const voiceOpen = (pass, { target = null, inGroup = false, groupVoice = false } = {}) => !!pass || (groupVoice === true && groupRoute(target, inGroup));

/** Asks the server whether the group's creator has a pass. The group code and member id go in headers, never the
 *  address, so server logs do not hold them. */
export const voiceRequest = (id, { group, member }) => ({ url: `/api/groups/voice/${id}`, headers: { 'x-group': group, 'x-member': member } });

// ---------- offline maps

/** "Download for offline" (the whole mountain ahead of time) is part of the pass. */
export const canDownload = (pass) => !!pass;

/**
 * The files of one mountain, for a download ahead of time. `required` must all arrive; `optional` may be missing
 * (older maps have no canopy). graphInline: the map file still holds its directions data (local preview).
 */
export function mountainFiles(id, { z16 = true, graphInline = false } = {}) {
  const heights = z16 ? ['terrain.z16', 'surround.z16'] : ['terrain.bin', 'surround.bin'];
  const at = (f) => `/data/${id}/${f}`;
  return {
    required: ['resort.json', heights[0]].map(at),
    optional: [heights[1], 'canopy.z8', 'landcover.z8', ...(graphInline ? [] : ['graph.json'])].map(at),
  };
}

/** The mountain a cached map file belongs to (or null for app files and the Forecast catalog). */
export const mountainOfPath = (path) => /^\/data\/([^/]+)\/[^/]+$/.exec(path)?.[1] ?? null;

/** With a pass, this many of the mountains opened last stay on the phone (besides those downloaded for offline). */
export const KEEP_RECENT = 5;

/**
 * Which mountains' saved map files to remove from the phone. The map you open stays on the phone for that day,
 * free. Without a pass, a map opened on an earlier day is removed (it downloads again next time it is opened online).
 * With a pass, mountains saved with "Download for offline" (`offline`) stay, and so do the KEEP_RECENT opened last
 * (`recent`: {id: time opened}; one with no time counts as oldest); the rest are removed, so the phone never has to
 * clear space by itself. `keep` (the mountain open now) always stays.
 * Never decided on a guess: the caller passes `known: false` when the server's answer about the pass is not in.
 */
export function staleMountains({ cached, opened = {}, today, pass, keep = [], known = true, offline = [], recent = {} }) {
  if (!known) return [];
  const ids = [...new Set(cached)];
  if (!pass) return ids.filter((id) => !keep.includes(id) && opened[id] !== today);
  const when = (id) => (keep.includes(id) ? Infinity : recent[id] || 0);
  return ids.filter((id) => !offline.includes(id)).sort((a, b) => when(b) - when(a)).slice(KEEP_RECENT);
}

export async function tidyCache(cache, prefs, { today, pass, known, keep = [], offline = [] }) {
  const byId = new Map();
  for (const req of await cache.keys()) {
    const id = mountainOfPath(new URL(req.url).pathname);
    if (id) (byId.get(id) || byId.set(id, []).get(id)).push(req);
  }
  const recent = prefs.get('recentMaps', {});
  const stale = staleMountains({ cached: [...byId.keys()], opened: prefs.get('openedMaps', {}), today, pass, keep, known, offline, recent });
  for (const id of stale) for (const req of byId.get(id)) await cache.delete(req);
  if (known) prefs.set('recentMaps', Object.fromEntries(Object.entries(recent).filter(([id]) => (byId.has(id) || keep.includes(id)) && !stale.includes(id))));
  return stale;
}

/**
 * What the Plans list offers to this account (owner, 2026-11-24). me: /api/me's answer. Returns
 * {action: {plan: 'buy' | 'have' | 'upgrade' | 'none'}, yearly: {plan, until} | null, shortUntil}:
 * - while a yearly pass is on (own Season or Crew, a crew seat, the owner pass) Day and Week are not sold;
 * - the Season Pass you have shows as yours; with a website Season Pass the Crew Pass is an upgrade
 *   (Paddle charges only the difference); one bought in the iPhone app is upgraded through Apple, so inside the
 *   app (inApp) it is the Apple Season Pass that shows Upgrade and a website one shows none; in the Android app
 *   (inApp 'google') no Season Pass shows Upgrade yet;
 * - while a Day or Week Pass runs, shortUntil is when the last one bought ends: a new one starts then.
 */
export function planChoices(me, now = Date.now(), inApp = false) {
  const own = (me?.purchases || []).filter((p) => (p.starts ?? 0) <= now && p.ends > now);
  const ownCrew = own.find((p) => p.plan === 'crew'), ownSeason = own.find((p) => p.plan === 'season');
  const pass = me?.pass || {};
  const action = { day: 'buy', week: 'buy', season: 'buy', crew: 'buy' };
  let yearly = null;
  if (pass.comp) {
    for (const k of Object.keys(action)) action[k] = 'none';
    yearly = { plan: 'comp', until: pass.until };
  } else if (ownCrew) {
    Object.assign(action, { day: 'none', week: 'none', season: 'none', crew: 'have' });
    yearly = { plan: 'crew', until: ownCrew.ends };
  } else if (ownSeason) {
    Object.assign(action, { day: 'none', week: 'none', season: 'have', crew: ownSeason.store === (inApp === 'google' ? 'none' : inApp ? 'apple' : 'paddle') ? 'upgrade' : 'none' });
    yearly = { plan: 'season', until: ownSeason.ends };
  } else if (pass.active && pass.member) {
    Object.assign(action, { day: 'none', week: 'none' });
    yearly = { plan: 'crew', until: pass.until, member: true };
  }
  const short = (me?.purchases || []).filter((p) => !p.renews && p.ends > now);
  const shortUntil = !yearly && short.length ? Math.max(...short.map((p) => p.ends)) : 0;
  return { action, yearly, shortUntil };
}
