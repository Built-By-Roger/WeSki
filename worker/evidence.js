// Map evidence from skiers: opt-in ski-day summaries and "report a map mistake" notes. Pure logic, unit tested.
//
// Privacy (see docs/PRIVACY_DATA.md and the privacy policy):
// - Only people who switch on "Help improve the maps" send anything, once per ski day, after the day ends.
// - The phone sends a summary, never a track: which runs were skied (run numbers on that map, with the map's build
//   stamp, because a rebuild renumbers the runs: counts are kept apart per build and never mixed) and which 20 m squares
//   off the known runs were skied through, plus one number: how many 20 m squares on the shown runs were skied (a count,
//   no places). No times, no order, no speed, no account, no device id. Only stretches
//   that look like skiing are used (ski speed, on the map, not on a lift, away from lodges, buildings and car parks). A one-day random key lets the server drop a duplicate upload; it is kept
//   three days and cannot be linked to the next day's key.
// - The server only adds counts. A square or run is published (and used) only once at least K different ski days
//   reached it, so no single person's day can be read back.
// - Lift waits (opt-in inside map help, "Include lift waits"): rows of [lift, minutes waited, hour of day]. No clock
//   time finer than the hour, no order, no place. Kept as counts per lift and hour; a lift's usual wait is published
//   only once at least K different ski days reached it (src/waits.js). With the same switch on, each wait is also sent
//   as the skier boards (lift, minutes, a random key that changes daily): kept one hour, shown as the live wait only
//   when two or more phones reported that lift in the last half hour.
import { unrude } from './room.js';
import { addWaits, publicWaits, MAX_WAIT_ROWS, WAIT_MAX_S, LIFT_KEY_RE } from '../src/waits.js';

export const K_ANON = 5;
export const CELL_M = 20;
export const MAX_CELLS = 6000;
export const MAX_RUNS = 400;
// The most on-run squares one ski day can have (20 m squares: 20,000 is 400 km of skiing, far beyond any real day).
export const MAX_ON_CELLS = 20000;
// Caps on one mountain's store (#224): at most this many different squares in all, and in one 1 km band (one stored
// row). Once full, new squares are no longer added; squares already there keep counting. A real mountain's off-run
// skiing is far below both (Stowe's whole map is about 70,000 squares).
export const MAX_MOUNTAIN_CELLS = 250000;
export const MAX_BAND_CELLS = 40000;
// The most squares one network (the daily-changing network key) may add to one mountain per day: about three full
// ski days of off-run squares. Beyond it the upload still counts its runs and day, without squares.
export const MAX_NET_CELLS_PER_DAY = 15000;
// Per-day totals ("how much of the skiing was on the drawn runs") are kept for this many days.
export const DAILY_KEEP = 400;
export const BUILD_RE = /^[0-9a-f]{12}$/;
export const buildOf = (b) => (typeof b?.build === 'string' && BUILD_RE.test(b.build) ? b.build : '');
export const REPORT_KINDS = ['missing', 'not_real', 'wrong_rating', 'wrong_place', 'closed_for_good', 'wrong_name', 'no_connection', 'other'];
// Replies to a known problem (#112, step 5): "This spot is fine" and "It's been fixed, thanks". Each carries `about`,
// the kind of problem it answers, and lowers that problem's confidence (worker/confidence.js). A reply is never a
// problem of its own and carries no note, rating or run number: only what is needed to find its problem.
export const COUNTER_KINDS = ['fine', 'fixed'];
// "It should be:" on a wrong-rating report. 'us': the four North American levels (resort.json `d`); 'colour': the
// European and Japanese piste colours (resort.json `c`). The phone says which scale its resort uses.
export const RATING_SCALES = {
  us: ['Green', 'Blue', 'Black', 'Double black'],
  colour: ['Green', 'Blue', 'Red', 'Black', 'Freeride / ski route'],
};

const isInt = (v, lo, hi) => Number.isInteger(v) && v >= lo && v <= hi;
export const RESORT_RE = /^[a-z0-9-]{2,40}$/;

/** Is `day` (YYYY-MM-DD) a real date no later than tomorrow (UTC) and no more than DAILY_KEEP days ago? */
export function plausibleDay(day, now = Date.now()) {
  const ms = Date.parse(day + 'T00:00:00Z');
  if (!Number.isFinite(ms) || new Date(ms).toISOString().slice(0, 10) !== day) return false;
  return ms <= now + 86400e3 && ms >= now - DAILY_KEEP * 86400e3;
}

/**
 * Check a ski-day summary. Returns {ok, resort, key, runs:Set, cells:Set, day, on} or {error}. `on` (newer phones, #112) is how many
 * 20 m squares on the shown runs were skied that day: a count only. Older phones send none (on stays null) and are left
 * out of the per-day on-map share.
 */
export function cleanSummary(b, now = Date.now()) {
  if (!b || typeof b !== 'object') return { error: 'bad body' };
  if (!RESORT_RE.test(b.resort || '')) return { error: 'bad resort' };
  if (!/^[0-9a-f]{32}$/.test(b.key || '')) return { error: 'bad key' };
  if (!/^\d{4}-\d{2}-\d{2}$/.test(b.day || '')) return { error: 'bad day' };
  const runs = new Set(), cells = new Set();
  if (!Array.isArray(b.runs) || b.runs.length > MAX_RUNS) return { error: 'bad runs' };
  for (const r of b.runs) if (isInt(r, 0, 100000)) runs.add(r);
  if (!Array.isArray(b.cells) || b.cells.length > MAX_CELLS) return { error: 'bad cells' };
  for (const c of b.cells) if (Array.isArray(c) && isInt(c[0], -5000, 5000) && isInt(c[1], -5000, 5000)) cells.add(`${c[0]},${c[1]}`);
  let on = null;
  if (b.on != null) {
    if (!isInt(b.on, 0, MAX_ON_CELLS)) return { error: 'bad on' };
    // a day with a date that cannot be right (far past, future) still adds its squares, but not to the per-day share
    if (plausibleDay(b.day, now)) on = b.on;
  }
  // lift waits (newer phones, only with "Include lift waits" on): [lift key, minutes, hour]; bad rows are dropped
  const waits = [];
  if (b.waits != null) {
    if (!Array.isArray(b.waits) || b.waits.length > MAX_WAIT_ROWS) return { error: 'bad waits' };
    for (const w of b.waits) {
      if (!Array.isArray(w) || typeof w[0] !== 'string' || !LIFT_KEY_RE.test(w[0])) continue;
      if (isInt(w[1], 0, WAIT_MAX_S / 60) && isInt(w[2], 0, 23)) waits.push([w[0], w[1], w[2]]);
    }
  }
  // resort and key are returned too: the Worker routes the summary by `resort` and the store drops a repeat by `key`
  // (before #112 they were left out, so every summary went to one store named "undefined" and repeats were not caught)
  return { ok: true, resort: b.resort, key: b.key, build: buildOf(b), runs, cells, day: b.day, on, waits: plausibleDay(b.day, now) ? waits : [] };
}

/** A square's 1 km band (the stored row it lives in, worker/stores.js). */
export const cellBand = (c) => Math.floor(Number(c.split(',')[0]) / (1000 / CELL_M));

/**
 * Keep only squares inside the map: `ext` is [width, height] in metres from the map's south-west corner (index.json,
 * written by tools/build_index.py). The phone only sends squares on the map, so anything outside is made up. A map
 * with no `ext` keeps all squares.
 */
export function cellsInside(cells, ext) {
  if (!Array.isArray(ext)) return cells;
  const nx = Math.ceil(ext[0] / CELL_M), ny = Math.ceil(ext[1] / CELL_M);
  return new Set([...cells].filter((c) => { const [x, y] = c.split(',').map(Number); return x >= 0 && y >= 0 && x <= nx && y <= ny; }));
}

/**
 * Add one summary to the running totals (plain objects: key -> count). A summary with an on-run count also adds to
 * `daily[day]` = {n: ski days with a count, on: on-run squares, off: off-run squares}, from which the share of skied
 * squares on the drawn runs is worked out per day (onMapShare). Only the newest DAILY_KEEP days are kept.
 * Run numbers belong to one map build: they are counted only when the summary's stamp is the live map's (`live`, ''
 * for a live map without one); any other stamp still adds its squares and its day, never run counts.
 */
export function addSummary(totals, s, live = '') {
  if ((s.build || '') === live) {
    const part = runPart(totals, live);
    for (const r of s.runs) part.runs[r] = (part.runs[r] || 0) + 1;
    if (live) part.days += 1;
  }
  if (!s.build && totals.old != null) totals.old += 1;
  // the caps (MAX_MOUNTAIN_CELLS, MAX_BAND_CELLS) only stop new squares; the counters are worked out once and kept
  // on the totals object, which is never stored whole
  if (!totals.cellCount) {
    const bands = new Map();
    for (const c of Object.keys(totals.cells)) bands.set(cellBand(c), (bands.get(cellBand(c)) || 0) + 1);
    Object.defineProperty(totals, 'cellCount', { value: { all: Object.keys(totals.cells).length, bands }, enumerable: false, writable: true });
  }
  const count = totals.cellCount;
  for (const c of s.cells) {
    if (totals.cells[c]) { totals.cells[c] += 1; continue; }
    const b = cellBand(c);
    if (count.all >= MAX_MOUNTAIN_CELLS || (count.bands.get(b) || 0) >= MAX_BAND_CELLS) continue;
    totals.cells[c] = 1;
    count.all += 1;
    count.bands.set(b, (count.bands.get(b) || 0) + 1);
  }
  totals.days = (totals.days || 0) + 1;
  if (s.waits?.length && s.day) addWaits((totals.waits ||= {}), s.waits, s.day);
  if (Number.isInteger(s.on) && s.day) {
    const daily = (totals.daily ||= {});
    const d = (daily[s.day] ||= { n: 0, on: 0, off: 0 });
    d.n += 1; d.on += s.on; d.off += s.cells.size;
    const days = Object.keys(daily);
    if (days.length > DAILY_KEEP) for (const old of days.sort().slice(0, days.length - DAILY_KEEP)) delete daily[old];
  }
}

/**
 * The share of skied squares that were on the drawn runs, per day, only for days with at least k ski days that sent a
 * count: [{day, days, pct}] oldest first. Days with fewer are left out entirely ("not enough ski days yet").
 */
export function onMapShare(daily = {}, k = K_ANON) {
  return Object.entries(daily).filter(([, d]) => d.n >= k && d.on + d.off > 0).sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([day, d]) => ({ day, days: d.n, pct: Math.round((1000 * d.on) / (d.on + d.off)) / 10 }));
}

/** The live build's run counts; a new live build keeps only the build before it. */
function runPart(totals, live) {
  if (!live) return totals;
  const builds = (totals.builds ||= {});
  if (!builds[live]) {
    const prev = Object.keys(builds).at(-1);
    totals.builds = prev ? { [prev]: builds[prev] } : {};
  }
  return (totals.builds[live] ||= { days: 0, runs: {} });
}

/**
 * What may be shown: only counts reached by at least K_ANON ski days. Run numbers belong to one map build, so `builds`
 * holds the run counts per build stamp ('' for summaries sent without one); `runs` repeats the unstamped ones.
 */
export function publicTotals(totals, k = K_ANON) {
  const pick = (o) => Object.fromEntries(Object.entries(o).filter(([, n]) => n >= k));
  const days = totals.days || 0, runs = pick(totals.runs || {});
  const builds = { '': { days: totals.old ?? days, runs } };
  for (const [b, p] of Object.entries(totals.builds || {})) builds[b] = { days: p.days, runs: pick(p.runs) };
  return { days, k, cell: CELL_M, runs, builds, cells: pick(totals.cells || {}), onMap: onMapShare(totals.daily, k) };
}

/** Do the public totals hold a run count for any map build? */
export const hasRunCounts = (heat) => Object.values(heat?.builds || { '': heat || {} }).some((p) => Object.keys(p.runs || {}).length > 0);

/** The run counts and ski days of one map build in the public totals: {days, runs}. Nothing known for a build is empty, never another build's. */
export function runCounts(heat, build) {
  return heat?.builds?.[build || ''] || (build ? { days: 0, runs: {} } : { days: heat?.days || 0, runs: heat?.runs || {} });
}

/** Usual lift waits that may be shown (see src/waits.js publicWaits). */
export const publicLiftWaits = (totals, k = K_ANON) => publicWaits(totals.waits || {}, k);

const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n);

/** Check a map-mistake report. It becomes public, like a note on a shared map. */
export function cleanReport(b, now = Date.now()) {
  if (!b || typeof b !== 'object') return { error: 'bad body' };
  if (!RESORT_RE.test(b.resort || '')) return { error: 'bad resort' };
  // a reply to a known problem ("fine", "fixed") must say which kind of problem it answers; nothing else may carry `about`
  const counter = COUNTER_KINDS.includes(b.kind);
  if (!counter && !REPORT_KINDS.includes(b.kind)) return { error: 'bad kind' };
  if (counter ? !REPORT_KINDS.includes(b.about) : b.about != null) return { error: 'bad about' };
  const x = Math.round(Number(b.x)), y = Math.round(Number(b.y));
  if (!isInt(x, -100000, 100000) || !isInt(y, -100000, 100000)) return { error: 'bad place' };
  // a reply has no note (it is one tap) and no run number (it is matched to its problem by the OSM id, name or spot)
  const text = counter ? '' : clean(b.text, 500);
  // leave out anything that looks like an email address or phone number: reports are public
  const safe = unrude(text).replace(/[^\s@]+@[^\s@]+/g, '[removed]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[removed]');
  // Optional, sent by newer phones (#112). None of these is published in the report list:
  // dev: a random id made once per app install (never tied to an account); the server keeps only a per-mountain hash.
  // near: how far, in metres, the phone's own GPS was from the reported spot when the report was sent (not the position).
  // run: the run's number on that map build, and build: that build's stamp, to compare with map-help counts of the
  // same build only. lat/lon: the reported spot itself.
  // ref: the run's OpenStreetMap way id, or "lift:<OSM id or name>" for a lift (not the run number, which changes
  // between map builds); worker/confidence.js groups reports about one run or lift by it.
  const dev = /^[0-9a-f]{32}$/.test(b.dev || '') ? b.dev : '';
  // a reply must come with an install id: it counts once per phone, so one person cannot cancel several reports
  if (counter && !dev) return { error: 'bad dev' };
  const near = Math.round(Number(b.near));
  const run = counter ? NaN : Number(b.run);
  const lat = Number(b.lat), lon = Number(b.lon);
  // should + scale: the rating a wrong-rating report says the run should have. Required for that kind from newer
  // phones; older phones sent none, so a wrong-rating report without it is still taken (should stays null).
  let should = null, scale = null;
  if (b.kind === 'wrong_rating' && b.should != null) {
    scale = b.scale == null ? 'us' : b.scale;
    if (!RATING_SCALES[scale] || !isInt(b.should, 0, RATING_SCALES[scale].length - 1)) return { error: 'bad rating' };
    should = b.should;
  }
  const placed = b.lat != null && b.lon != null && Number.isFinite(lat) && Number.isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180;
  return {
    ok: true,
    report: {
      resort: b.resort, kind: b.kind, x, y, ref: clean(b.ref, 60), name: clean(b.name, 80), text: safe, at: now,
      dev, near: b.near != null && isInt(near, 0, 100000) ? near : null, run: b.run != null && isInt(run, 0, 100000) ? run : null,
      lat: placed ? Math.round(lat * 1e5) / 1e5 : null, lon: placed ? Math.round(lon * 1e5) / 1e5 : null,
      should, scale, about: counter ? b.about : null, build: counter ? '' : buildOf(b),
    },
  };
}

// What the public lists show of a report's place and time (#228): the place rounded to about 20 m and the time to the
// day (UTC), so a report sent from the reporter's own GPS does not publish where they stood to the metre and second.
// The owners' daily email reads the exact values from the store (ResortLog.digestPart).
export const PUBLIC_PLACE_M = 20;
const roundM = (v) => (Number.isFinite(v) ? Math.round(v / PUBLIC_PLACE_M) * PUBLIC_PLACE_M : v);
const roundDeg = (v) => (Number.isFinite(v) ? Math.round(v * 5000) / 5000 : v);   // 0.0002 degrees: about 22 m north-south
const toDay = (ms) => (Number.isFinite(ms) ? Math.floor(ms / 86400e3) * 86400e3 : ms);
export const publicReport = (r) => ({ ...r, x: roundM(r.x), y: roundM(r.y), lat: roundDeg(r.lat), lon: roundDeg(r.lon), at: toDay(r.at) });
export const publicProblem = (p) => ({ ...p, x: roundM(p.x), y: roundM(p.y), lat: roundDeg(p.lat), lon: roundDeg(p.lon), latest: toDay(p.latest) });
