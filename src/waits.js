// Lift waits: how long a skier stood in line before each lift ride, and the usual wait per lift and hour built from
// many skiers' days. Pure, unit tested in tests/waits.test.js. Used on the phone (src/main.js) and on the server
// (worker/evidence.js, worker/stores.js).
//
// Privacy (docs/PRIVACY_DATA.md): the phone works the waits out from its own track. Only with "Help improve the maps"
// and "Include lift waits" on does it send them, the day after, as rows of [lift, minutes waited, hour of day]: no
// clock time finer than the hour, no order, no place, no account or device id. The server keeps counts only and
// publishes a lift's usual wait once at least K_ANON different ski days reached it.
import { nearestOnLine } from './geo.js';
import { ST, computeStats } from './tracker.js';

export const WAIT_BASE_M = 80;        // standing this close to the lift's loading end counts as being in its line
export const WAIT_MAX_S = 30 * 60;    // longer than this is a break, not a line: left out
export const MAX_WAIT_ROWS = 80;      // the most lift rides one ski day sends
// Minutes waited are counted in these bands (upper edge, minutes); the usual wait is the middle band's typical value.
export const WAIT_BANDS = [1, 3, 6, 10, 15, 20, 30];
const BAND_MID_S = [30, 120, 270, 480, 750, 1050, 1500];
export const LIVE_WINDOW_S = 30 * 60; // a live wait is built from reports this recent
export const LIVE_MIN = 2;            // and shown only when this many different phones reported the lift
export const LIVE_KEEP_S = 60 * 60;   // the server deletes a live report after this long
export const LIFT_KEY_RE = /^(\d{1,15}|n:[^\u0000-\u001f<>]{1,50})$/;
const STALL_S = 180;                  // on one spot for this long, while still
const STALL_NEAR_M = 20;              //   further than this from the loading point, is standing about, not queueing
const STALL_GAIN_M = 6;               // "one spot" means within this distance (GPS wobbles a few metres)
const INDOOR_S = 60;                  // this long inside a building that is not the lift's station: not a line
const STATION_M = 35;                 // a building this close to an end of the lift line is its station
export const LIVE_FRESH_S = 15 * 60;  // with LIVE_FRESH_N phones this recent, older reports are left out
export const LIVE_FRESH_N = 3;
const LEAVE_S = 25;                   // riding out of the loading area, taken off a live wait
const MATCH_M = 60;                   // a ride's middle must be this close to a lift line to be that lift
const ARRIVE_S = 90;                  // the skier must have been skiing this shortly before reaching the line

/** The name a lift's waits are kept under: its OpenStreetMap id where it has one (it survives a map rebuild), else its name. */
export const liftKey = (l) => (l.osm ? String(l.osm) : 'n:' + String(l.name || '').slice(0, 50));

/**
 * The line before each lift ride in one tracked session. P: points [time ms, x, y, z, state, gap]; lifts: resort.lifts.
 * Returns [{lift (index), key, wait (seconds), t (ms, boarding)}]. A ride counts only when the whole wait was seen:
 * the skier skied up to the loading end, stayed within WAIT_BASE_M of it with no GPS gap, and boarded within
 * WAIT_MAX_S. The first ride of the day from the car park or lodge is therefore left out (nobody skied up to it).
 */
export function liftWaits(P, lifts, buildings = []) {
  const out = [];
  if (!P || P.length < 3 || !lifts?.length) return out;
  for (const ride of computeStats(P).lifts) {
    const mid = P[(ride.i0 + ride.i1) >> 1];
    let best = -1, bd = MATCH_M;
    lifts.forEach((l, i) => { const d = nearestOnLine(l.pts, mid[1], mid[2]).d; if (d < bd) { bd = d; best = i; } });
    if (best < 0) continue;
    const L = lifts[best], q = L.pts, a = P[ride.i0];
    // the loading end: the bottom, or for a lift that carries skiers both ways the end nearer to where the ride began
    let bx = q[0], by = q[1];
    if (L.both) {
      const tx = q[q.length - 2], ty = q[q.length - 1];
      if (Math.hypot(a[1] - tx, a[2] - ty) < Math.hypot(a[1] - bx, a[2] - by)) { bx = tx; by = ty; }
    }
    const wait = waitBefore(P, ride.i0, bx, by, offLimits(buildings, L));
    if (wait == null) continue;
    out.push({ lift: best, key: liftKey(L), wait: Math.round(wait), t: a[0] });
  }
  return out;
}

/** Seconds spent within WAIT_BASE_M of the loading end (bx, by) up to point i, or null when the whole wait was not seen. */
function waitBefore(P, i, bx, by, indoors = []) {
  const near = (p) => Math.hypot(p[1] - bx, p[2] - by) <= WAIT_BASE_M;
  if (!near(P[i])) return null;                             // the ride was picked up part-way: its start was not seen
  let k = i;
  while (k > 0 && near(P[k - 1])) {
    if (P[k][5] || P[k - 1][4] === ST.LIFT) return null;    // a GPS gap, or straight off another lift
    k--;
  }
  if (k === 0 || P[k][5]) return null;                      // arrival not seen
  let skied = false;
  for (let j = k - 1; j >= 0 && P[k][0] - P[j][0] <= ARRIVE_S * 1000; j--) {
    if (P[j + 1][5]) break;
    if (P[j][4] === ST.SKI) { skied = true; break; }
  }
  if (!skied) return null;
  const wait = (P[i][0] - P[k][0]) / 1000;
  if (wait < 0 || wait > WAIT_MAX_S) return null;
  if (!looksLikeLine(P, k, i, bx, by, indoors)) return null;
  return wait;
}

/**
 * Was the time between points k and i spent in a lift line, not standing about? Two checks:
 * - a line shuffles forward: someone more than STALL_NEAR_M from the loading point who stays on one spot (within
 *   STALL_GAIN_M) for STALL_S was waiting for a friend or adjusting boots, not queueing. Standing at the front is fine
 *   (a stopped lift);
 * - nobody queues indoors: INDOOR_S or more inside a building that is not this lift's own station means a lodge stop.
 */
function looksLikeLine(P, k, i, bx, by, indoors) {
  let inT = 0, a = k;
  for (let j = k; j <= i; j++) {
    const p = P[j];
    if (j > k && indoors.some((b) => inPoly(b, p[1], p[2]))) { inT += p[0] - P[j - 1][0]; if (inT >= INDOOR_S * 1000) return false; }
    // the newest point at least STALL_S before this one; has the skier stayed on one spot ever since?
    while (a + 1 <= j && p[0] - P[a + 1][0] >= STALL_S * 1000) a++;
    if (p[0] - P[a][0] < STALL_S * 1000 || Math.hypot(p[1] - bx, p[2] - by) <= STALL_NEAR_M) continue;
    let moved = false;
    for (let m = a + 1; m <= j && !moved; m++) moved = Math.hypot(P[m][1] - P[a][1], P[m][2] - P[a][2]) > STALL_GAIN_M;
    if (!moved) return false;
  }
  return true;
}

function inPoly(q, x, y) {
  let inside = false;
  for (let a = 0, b = q.length - 2; a < q.length; b = a, a += 2) {
    if ((q[a + 1] > y) !== (q[b + 1] > y) && x < ((q[b] - q[a]) * (y - q[a + 1])) / (q[b + 1] - q[a + 1]) + q[a]) inside = !inside;
  }
  return inside;
}

/**
 * The buildings a wait at lift L may not pass through: every mapped building except the lift's own stations. A station
 * is a building the lift line runs into or out of (Stowe's gondola leaves from a barn; many gondolas and trams load
 * indoors): one that holds either end of the line, or stands within STATION_M of it. Returns their outlines.
 */
export function offLimits(buildings, L) {
  const q = L.pts, ends = [[q[0], q[1]], [q[q.length - 2], q[q.length - 1]]];
  const station = (b) => ends.some(([ex, ey]) => {
    if (inPoly(b, ex, ey)) return true;
    for (let a = 0; a < b.length; a += 2) if (Math.hypot(b[a] - ex, b[a + 1] - ey) <= STATION_M) return true;
    return false;
  });
  return (buildings || []).map((b) => b.pts).filter((b) => b?.length >= 6 && !station(b));
}

/**
 * The wait just finished, for a live report: called once the phone knows it is riding lift L (LiftSense), with the
 * track so far. Looks back up to five minutes for the last point still at the loading end and measures the line before
 * it, less the few seconds it takes to ride out of the loading area. Returns seconds, or null when it was not seen whole.
 */
export function waitJustNow(P, L, down = false, buildings = []) {
  if (!P || P.length < 3 || !L?.pts) return null;
  const q = L.pts, top = down && L.both;
  const bx = top ? q[q.length - 2] : q[0], by = top ? q[q.length - 1] : q[1];
  const last = P[P.length - 1][0];
  for (let i = P.length - 1; i > 0 && last - P[i][0] <= 300e3; i--) {
    if (P[i][5]) return null;
    // the last point at the loading end that is not already marked as riding
    if (P[i][4] === ST.LIFT || Math.hypot(P[i][1] - bx, P[i][2] - by) > WAIT_BASE_M) continue;
    const w = waitBefore(P, i, bx, by, offLimits(buildings, L));
    return w == null ? null : Math.max(0, Math.round(w - LEAVE_S));
  }
  return null;
}

/**
 * Live waits from the reports of the last LIVE_WINDOW_S seconds. rows: [{at ms, k lift key, min, key phone's day key, net optional network key}]; the reports used must also come from LIVE_MIN networks.
 * A lift is given only when at least LIVE_MIN different phones reported it; each phone counts once, with its newest
 * report. All of them are used: the answer is the middle wait. Returns {lift key: {wait seconds (middle report), n phones, age seconds since the newest}}.
 */
export function liveNow(rows, now = Date.now()) {
  const by = new Map();
  for (const r of rows) {
    if (now - r.at > LIVE_WINDOW_S * 1000 || r.at > now + 60e3) continue;
    const m = by.get(r.k) || by.set(r.k, new Map()).get(r.k), old = m.get(r.key);
    if (!old || r.at > old.at) m.set(r.key, r);
  }
  const out = {};
  for (const [k, m] of by) {
    if (m.size < LIVE_MIN) continue;
    let list = [...m.values()];
    // a busy lift: the last quarter of an hour alone says more than the last half hour
    const fresh = list.filter((r) => now - r.at <= LIVE_FRESH_S * 1000);
    if (fresh.length >= LIVE_FRESH_N) list = fresh;
    // one report far from the rest (someone who stood about in a way the phone could not tell) is left out
    if (list.length >= 3) { const mid = median(list.map((r) => r.min)); list = list.filter((r) => r.min <= Math.max(3 * mid, mid + 5)); }
    if (new Set(list.map((r) => r.net ?? r.key)).size < LIVE_MIN) continue;
    out[k] = { wait: median(list.map((r) => r.min)) * 60, n: list.length, age: Math.max(0, Math.round((now - Math.max(...list.map((r) => r.at))) / 1000)) };
  }
  return out;
}

/** Check a live report: {resort, lift, min, key}. Returns {ok, resort, row: {k, min, key}} or {error}. */
export function cleanLive(b) {
  if (!b || typeof b !== 'object') return { error: 'bad body' };
  if (!/^[a-z0-9-]{2,40}$/.test(b.resort || '')) return { error: 'bad resort' };
  if (typeof b.lift !== 'string' || !LIFT_KEY_RE.test(b.lift)) return { error: 'bad lift' };
  if (!Number.isInteger(b.min) || b.min < 0 || b.min > WAIT_MAX_S / 60) return { error: 'bad wait' };
  if (!/^[0-9a-f]{32}$/.test(b.key || '')) return { error: 'bad key' };
  return { ok: true, resort: b.resort, row: { k: b.lift, min: b.min, key: b.key } };
}

/** The hour (0-23) and weekday (0 Sunday) on the mountain's clock (`tz` from the resort index); the phone's own clock without one. */
export function mountainClock(ms, tz) {
  const d = new Date(ms);
  try {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz || undefined, hour: 'numeric', hourCycle: 'h23', weekday: 'short' }).formatToParts(d).map((x) => [x.type, x.value]));
    return { hour: +p.hour, day: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(p.weekday) };
  } catch {
    return { hour: d.getHours(), day: d.getDay() };
  }
}

/** Rows for the day-after summary: [lift key, whole minutes waited, hour of day 0-23 on the mountain's clock]. */
export function waitRows(waits, tz) {
  return waits.slice(0, MAX_WAIT_ROWS).map((w) => [w.key, Math.round(w.wait / 60), mountainClock(w.t, tz).hour]);
}

/** Is this YYYY-MM-DD a Saturday or Sunday? */
export function isWeekend(day) {
  const d = new Date(day + 'T12:00:00Z').getUTCDay();
  return d === 0 || d === 6;
}

const bandOf = (min) => { const i = WAIT_BANDS.findIndex((b) => min <= b); return i < 0 ? WAIT_BANDS.length - 1 : i; };
const median = (a) => { const s = [...a].sort((x, y) => x - y); return s[(s.length - 1) >> 1]; };

/**
 * Add one ski day's rows to the totals: {lift key: {any: [band counts], c: {"d9" | "w13": [band counts]}}} ("d" weekday,
 * "w" weekend, then the hour). A ski day counts once per lift and once per lift-and-hour, with its middle wait there,
 * so one person riding a lift twenty times weighs the same as one riding it once.
 */
export function addWaits(totals, rows, day) {
  const we = isWeekend(day) ? 'w' : 'd', by = new Map();
  for (const [key, min, hour] of rows) {
    const e = by.get(key) || by.set(key, { all: [], h: new Map() }).get(key);
    e.all.push(min);
    (e.h.get(hour) || e.h.set(hour, []).get(hour)).push(min);
  }
  const zero = () => WAIT_BANDS.map(() => 0);
  for (const [key, e] of by) {
    const L = (totals[key] ||= { any: zero(), c: {} });
    L.any[bandOf(median(e.all))] += 1;
    for (const [hour, list] of e.h) (L.c[we + hour] ||= zero())[bandOf(median(list))] += 1;
  }
}

const daysIn = (bands) => bands.reduce((n, v) => n + v, 0);
function usual(bands) {
  const n = daysIn(bands); let run = 0;
  for (let i = 0; i < bands.length; i++) { run += bands[i]; if (run * 2 >= n) return BAND_MID_S[i]; }
  return BAND_MID_S[0];
}

/**
 * What may be shown: per lift, the usual wait in seconds over all hours (`any`) and per weekday or weekend hour (`c`),
 * each only where at least k different ski days reached it. {days, k, lifts: {key: {any, n, c: {"d9": seconds}}}}
 */
export function publicWaits(totals = {}, k = 5) {
  const lifts = {};
  for (const [key, L] of Object.entries(totals)) {
    const n = daysIn(L.any);
    if (n < k) continue;
    const c = {};
    for (const [slot, bands] of Object.entries(L.c)) if (daysIn(bands) >= k) c[slot] = usual(bands);
    lifts[key] = { any: usual(L.any), n, c };
  }
  return { k, lifts };
}

/**
 * The wait to plan with at each lift: the live one where skiers reported it in the last half hour (pub.now), else the
 * usual one for this hour. Returns {waits: {lift index: seconds}, live: {lift index: number of reports}}.
 */
export function currentWaits(pub, lifts, when = new Date(), tz) {
  const waits = usualWaits(pub, lifts, when, tz), live = {};
  if (pub?.now) lifts.forEach((l, i) => {
    const e = pub.now[liftKey(l)];
    if (e && Number.isFinite(e.wait)) { waits[i] = e.wait; live[i] = e.n; }
  });
  return { waits, live };
}

/**
 * The usual wait (seconds) at each lift around `when` on the mountain's clock (`tz`): that hour's own figure for a weekday or weekend, else the
 * neighbouring hour's, else the lift's figure over all hours. pub: the answer of /api/waits/<id>; lifts: resort.lifts.
 * Returns {lift index: seconds}, ready for the router (opts.waits). Lifts nobody has reported are left out.
 */
export function usualWaits(pub, lifts, when = new Date(), tz) {
  const out = {};
  if (!pub?.lifts) return out;
  const { day, hour: h } = mountainClock(when.getTime(), tz), we = day === 0 || day === 6 ? 'w' : 'd';
  lifts.forEach((l, i) => {
    const e = pub.lifts[liftKey(l)];
    if (!e) return;
    const v = e.c?.[we + h] ?? e.c?.[we + (h - 1)] ?? e.c?.[we + (h + 1)] ?? e.any;
    if (Number.isFinite(v)) out[i] = v;
  });
  return out;
}
