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
export function liftWaits(P, lifts) {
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
    const near = (p) => Math.hypot(p[1] - bx, p[2] - by) <= WAIT_BASE_M;
    if (!near(a)) continue;                                   // the ride was picked up part-way: its start was not seen
    let k = ride.i0, ok = true;
    while (k > 0 && near(P[k - 1])) {
      if (P[k][5] || P[k - 1][4] === ST.LIFT) { ok = false; break; }   // a GPS gap, or straight off another lift
      k--;
    }
    if (!ok || k === 0 || P[k][5]) continue;                  // arrival not seen
    let skied = false;
    for (let j = k - 1; j >= 0 && P[k][0] - P[j][0] <= ARRIVE_S * 1000; j--) {
      if (P[j + 1][5]) break;
      if (P[j][4] === ST.SKI) { skied = true; break; }
    }
    if (!skied) continue;
    const wait = (a[0] - P[k][0]) / 1000;
    if (wait < 0 || wait > WAIT_MAX_S) continue;
    out.push({ lift: best, key: liftKey(L), wait: Math.round(wait), t: a[0] });
  }
  return out;
}

/** Rows for the day-after summary: [lift key, whole minutes waited, hour of day 0-23 on the phone's clock]. */
export function waitRows(waits) {
  return waits.slice(0, MAX_WAIT_ROWS).map((w) => [w.key, Math.round(w.wait / 60), new Date(w.t).getHours()]);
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
 * The usual wait (seconds) at each lift around `when`: that hour's own figure for a weekday or weekend, else the
 * neighbouring hour's, else the lift's figure over all hours. pub: the answer of /api/waits/<id>; lifts: resort.lifts.
 * Returns {lift index: seconds}, ready for the router (opts.waits). Lifts nobody has reported are left out.
 */
export function usualWaits(pub, lifts, when = new Date()) {
  const out = {};
  if (!pub?.lifts) return out;
  const day = when.getDay(), we = day === 0 || day === 6 ? 'w' : 'd', h = when.getHours();
  lifts.forEach((l, i) => {
    const e = pub.lifts[liftKey(l)];
    if (!e) return;
    const v = e.c?.[we + h] ?? e.c?.[we + (h - 1)] ?? e.c?.[we + (h + 1)] ?? e.any;
    if (Number.isFinite(v)) out[i] = v;
  });
  return out;
}
