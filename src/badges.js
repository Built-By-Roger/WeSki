// Badges and totals from the saved ski days (issue #1015). Pure: saved days in, badges and numbers out; no page, no
// storage, no network. The screens are in src/badgesui.js, comparing in a group in src/compare.js.
// Rules for adding a badge (owners, 2026-12-29): nothing that rewards risk. Never speed, black or hard runs, closed
// terrain, skiing in the dark or alone, and no "biggest day" (it would push tired people to go on). Totals grow slowly on
// their own; an early lift and a full day count between 7:00 and 17:00 only. Simulated days never count.

/** Lowest first. How hard a badge is to get decides its tier; the colours are in src/styles.css (.medal.bronze and so on). */
export const TIERS = ['bronze', 'silver', 'gold', 'platinum', 'diamond'];
/** [id, what is counted, how much is needed, tier (place in TIERS)]. Names and pictures are in src/badgesui.js. */
export const BADGES = [
  ['days1', 'days', 1, 0], ['days5', 'days', 5, 1], ['days10', 'days', 10, 2], ['days25', 'days', 25, 3], ['days50', 'days', 50, 4],
  ['vert1', 'vert', 1000, 0], ['vert2', 'vert', 4806, 1], ['vert3', 'vert', 8849, 2], ['vert4', 'vert', 25000, 3], ['vert5', 'vert', 100000, 4],
  ['runs1', 'runs', 10, 0], ['runs2', 'runs', 50, 1], ['runs3', 'runs', 100, 2], ['runs4', 'runs', 500, 4],
  ['mtn1', 'mountains', 2, 0], ['mtn2', 'mountains', 5, 2], ['mtn3', 'mountains', 10, 4],
  ['ctry1', 'countries', 2, 1], ['ctry2', 'countries', 3, 3],
  ['early1', 'early', 1, 0], ['early2', 'early', 5, 1], ['full1', 'full', 1, 1],
  ['row1', 'row', 3, 1], ['row2', 'row', 5, 2],
  ['season1', 'seasons', 2, 2], ['season2', 'seasons', 3, 3],
  ['dist1', 'dist', 42195, 1], ['dist2', 'dist', 500000, 4],
].map(([id, metric, need, tier]) => ({ id, metric, need, tier: TIERS[tier] }));

const EARLY = 9 * 60, MORNING = 7 * 60, EVENING = 17 * 60; // minutes of the day at the mountain
export const FULL_DAY_MS = 5 * 3600 * 1000;

const num = (v) => (Number.isFinite(v) && v > 0 ? v : 0);
const clocks = new Map();
function clock(tz) {
  if (!clocks.has(tz)) {
    const opt = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' };
    let f;
    try { f = new Intl.DateTimeFormat('en-CA', { ...opt, timeZone: tz || undefined }); } catch { f = new Intl.DateTimeFormat('en-CA', opt); }
    clocks.set(tz, f);
  }
  return clocks.get(tz);
}
/** {day: 'YYYY-MM-DD', min: minutes since midnight} at the mountain (its time zone; the phone's when it is not known). */
export function localTime(ms, tz) {
  const p = Object.fromEntries(clock(tz).formatToParts(ms).map((x) => [x.type, x.value]));
  return { day: `${p.year}-${p.month}-${p.day}`, min: +p.hour * 60 + +p.minute };
}
/** The country at the end of a mountain's region ("Tyrol, Austria"), or null. */
export const countryOf = (place) => (typeof place?.region === 'string' && place.region.split(',').pop().trim()) || null;

/** One saved session made small: only what badges and totals need, without its track. place: its entry in the mountain list.
 *  An imported day from a mountain without a map here (`origin`, #1024) names no mountain and no country. */
export function sessionSummary(s, place = null) {
  const st = s.stats || {}, tz = place?.tz, start = num(s.start);
  const timed = (list) => (Array.isArray(list) ? list : []).filter((r) => num(r?.t0) && num(r?.t1));
  const lifts = timed(st.lifts), day = localTime(start, tz).day;
  const inDay = [...timed(st.runs), ...lifts].filter((r) => { const a = localTime(r.t0, tz), b = localTime(r.t1, tz); return a.day === day && b.day === day && a.min >= MORNING && b.min <= EVENING; });
  return {
    id: s.id, start, day, resort: s.origin ? null : s.resort || 'jay-peak', sim: !!s.sim, imported: !!s.imported, south: (s.origin ?? place)?.lat < 0, country: s.origin ? null : countryOf(place),
    vert: num(st.vert), runs: Math.round(num(st.runCount)), dist: num(st.skiDist),
    early: lifts.some((l) => { const at = localTime(l.t0, tz); return at.day === day && at.min >= MORNING && at.min < EARLY; }),
    from: inDay.length ? Math.min(...inDay.map((r) => r.t0)) : null, to: inDay.length ? Math.max(...inDay.map((r) => r.t1)) : null,
  };
}

/** Does this session count: really skied (not the simulated location) and at least one run. */
export const counts = (x) => !x.sim && x.runs > 0 && x.start > 0;

/** The winter a day belongs to: August to July in the north, the calendar year in the south. */
const seasonOf = (x) => { const [y, m] = x.day.split('-').map(Number); return x.south ? `s${y}` : `n${m >= 8 ? y : y - 1}`; };
const dayNumber = (day) => Date.parse(`${day}T00:00:00Z`) / 864e5;

/**
 * Every badge with the day it was earned and the progress so far, from session summaries in any order.
 * Returns {list: [{id, metric, need, tier, have, at (start of the session that earned it, or null), day (its date at
 * the mountain), session}], earned (count),
 * next (the badge closest to being earned, or null)}. have never goes above need.
 */
export function badgeState(summaries) {
  const all = summaries.filter(counts).sort((a, b) => a.start - b.start);
  const m = { days: 0, vert: 0, runs: 0, mountains: 0, countries: 0, early: 0, full: 0, row: 0, seasons: 0, dist: 0 };
  const sets = { day: new Set(), resort: new Set(), country: new Set(), season: new Set(), early: new Set(), full: new Set() }, spans = new Map();
  const won = new Map();
  let row = 0, last = null;
  for (const x of all) {
    const day = dayNumber(x.day);
    if (day !== last) row = day - last === 1 && last !== null ? row + 1 : 1;
    last = day;
    sets.day.add(x.day); sets.season.add(seasonOf(x));
    if (x.resort) sets.resort.add(x.resort);
    if (x.country) sets.country.add(x.country);
    if (x.early) sets.early.add(x.day);
    if (x.from != null) {   // several sessions on one day (a break, a group joined) are one day out
      const was = spans.get(x.day), span = [Math.min(x.from, was?.[0] ?? x.from), Math.max(x.to, was?.[1] ?? x.to)];
      spans.set(x.day, span);
      if (span[1] - span[0] >= FULL_DAY_MS) sets.full.add(x.day);
    }
    m.days = sets.day.size; m.mountains = sets.resort.size; m.countries = sets.country.size; m.seasons = sets.season.size;
    m.early = sets.early.size; m.full = sets.full.size; m.row = Math.max(m.row, row);
    m.vert += x.vert; m.runs += x.runs; m.dist += x.dist;
    for (const b of BADGES) if (!won.has(b.id) && m[b.metric] >= b.need) won.set(b.id, x);
  }
  const list = BADGES.map((b) => ({ ...b, have: Math.min(m[b.metric], b.need), at: won.get(b.id)?.start ?? null, day: won.get(b.id)?.day ?? null, session: won.get(b.id)?.id ?? null }));
  const open = list.filter((b) => b.at === null).sort((a, b) => b.have / b.need - a.have / a.need);
  return { list, earned: won.size, next: open[0] || null };
}

/** The badges one saved session brought. */
export const badgesFrom = (summaries, id) => badgeState(summaries).list.filter((b) => b.at !== null && b.session === id);

/** The first day of the season under way at a mountain in the north (August) or the south (January). */
export function seasonStart(today, south = false) {
  const [y, m] = today.split('-').map(Number);
  return south ? `${y}-01-01` : `${m >= 8 ? y : y - 1}-08-01`;
}

/**
 * Totals for comparing in a group: whole metres and counts, today and this season, never a speed, a mountain or a time.
 * Imported days (#1024) are left out: bringing them in is no choice to show them to a group.
 * Returns {today: {v, r}, season: {v, r, d}}. today: 'YYYY-MM-DD' at the mountain.
 */
export function totalsOf(summaries, today, south = false) {
  const from = seasonStart(today, south), out = { today: { v: 0, r: 0 }, season: { v: 0, r: 0, d: 0 } }, days = new Set();
  for (const x of summaries) {
    if (!counts(x) || x.imported || x.day < from || x.day > today) continue;
    out.season.v += x.vert; out.season.r += x.runs; days.add(x.day);
    if (x.day === today) { out.today.v += x.vert; out.today.r += x.runs; }
  }
  out.season.v = Math.round(out.season.v); out.today.v = Math.round(out.today.v); out.season.d = days.size;
  return out;
}
