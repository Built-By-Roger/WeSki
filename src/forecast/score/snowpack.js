// Score 2.0 (docs/FORECAST_SCORING.md, "Snow on the ground (2.0.0)"): how old the snow is and how much lies at the base,
// from measured or analysed snow depth; 2.1 ("Snow age for every mountain (2.1.0)") dates the snow for every mountain from
// the GFS model's own past snowfall, which the local data corrects. Without any of them, nothing here changes a score.
import { curve } from './components.js';

/** A day with this much snowfall (cm, the larger of the two sites) resets the snow age. */
export const SNOWFALL_DAY_CM = 5;
/** A day-to-day rise of the analysed depth (cm, base or summit) that counts as a snowfall day. */
export const DEPTH_RISE_CM = 3;
/** Snow age (days) → surface points taken off: none up to 3 dry days, 12 by 10 days. */
export const AGE_SHIFT = curve([[3, 0], [10, 12]]);
/** Base depth (cm) → share of the thin-cover penalty: all of it at 15 cm or less, none from 50 cm. */
export const THIN_SHARE = curve([[15, 1], [50, 0]]);
/**
 * Largest thin-cover penalty in surface points, by where the depth comes from: the resort's own report (its runs, snowmaking
 * included); a measured station (natural snow at one point: thin there means little natural terrain, but the groomed runs
 * may have a machine-made base it cannot see); or only an analysis (natural snow, modelled, and it can under-read more).
 */
export const THIN_MAX = { resort: 16, station: 11, analysis: 7 };
/**
 * 2.1.0 (Comparable everywhere): the thin cover no longer changes any score, because a worldwide estimate of the base that
 * is fair to every mountain does not exist (the model's own depth read 1 to 3 cm at Mammoth and Palisades against 91 and
 * 51 cm reported). A known base of this depth (cm) or less is shown as the day note `NT_THIN_BASE` instead.
 */
export const THIN_IN_SCORE = false;
export const THIN_NOTE_CM = 30;
/**
 * The analysis' series dates snowfalls only where it holds a real snowpack: below this depth (cm, the deeper of its two
 * cells on its newest day) its day-to-day changes are within its noise and a resort skis on machine-made snow it cannot
 * age, so the series then gives no age (Stowe, 2026-12-16: 0 cm in the analysis while a station measured 15 cm).
 */
export const ANALYSIS_AGE_MIN_CM = 10;
/**
 * A model snowfall day (2.1.0): this much (cm) at a site on the date, or over the date and the day before. A 25 km model
 * spreads mountain snow thin over several days, so one day alone missed real snowfalls (Deer Valley, 2026-12-17).
 */
export const MODEL_SNOW_CM = 5;
/** Of a two-day snowfall, at least this much (cm) must fall on the date itself, so the dry day after a snowfall is not one. */
export const MODEL_SNOW_DATE_CM = 1;
/** The resort's new-snow windows (field, days back the window reaches on the report's date). */
const RESORT_WINDOWS = [['new48hCm', 1], ['new72hCm', 2], ['new7dCm', 6]];
/** Settled base gained per cm of forecast snowfall at the base, for later days. */
export const SETTLED_SHARE = 0.4;
/** A depth reading older than this many days before day 0 is not used. */
export const DEPTH_MAX_AGE_DAYS = 3;
/**
 * Crust or wetness at which the age penalty is gone: an icy refreeze is already scored by the crust term, and softened snow
 * by the wet term, so old snow is only counted while the surface is neither (no double count).
 */
export const AGE_FADE_FULL = 0.5;
/** Most surface points the two together can take off; 0.45 x 30 = 13.5 day points at most. */
export const SHIFT_MAX = 30;

const dayMs = (d) => Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10));
const daysFrom = (a, b) => Math.round((dayMs(b) - dayMs(a)) / 864e5);
const isDate = (d) => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d);
const finite = (x) => (Number.isFinite(x) ? x : null);

/** The SNODAS analysis in the shape `{ source, date, baseCm, summitCm, series: [{ date, baseCm, summitCm }] }`, or null. */
export function readAnalysis(pack) {
  if (!pack || typeof pack !== 'object') return null;
  const series = (Array.isArray(pack.series) ? pack.series : [])
    .filter((p) => p && isDate(p.date))
    .map((p) => ({ date: p.date, baseCm: finite(p.baseCm), summitCm: finite(p.summitCm) }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  const date = isDate(pack.date) ? pack.date : series.at(-1)?.date ?? null;
  if (!date) return null;
  const last = series.find((p) => p.date === date);
  return { source: String(pack.source ?? 'analysis'), date, baseCm: finite(pack.baseCm) ?? last?.baseCm ?? null, summitCm: finite(pack.summitCm) ?? last?.summitCm ?? null, series };
}

/** The measured depth from `/api/history` (`snowDepth`): `{ cm, at, analysis, change24h }`, or null. */
function readDepth(depth) {
  if (!depth || !Number.isFinite(depth.cm) || depth.cm < 0 || !Number.isFinite(depth.at)) return null;
  return { cm: depth.cm, date: new Date(depth.at - 1).toISOString().slice(0, 10), analysis: depth.analysis === true, change24h: finite(depth.change24h) };
}

/** The resort's own snow report from its status (`opts.resortSnow`), or null. A base of 0 counts as not given. */
function readResort(r) {
  if (!r || !isDate(r.date)) return null;
  const cm = (k) => (Number.isFinite(r[k]) && r[k] >= 0 ? r[k] : null);
  const out = { date: r.date, baseCm: cm('baseCm') || null, new24hCm: cm('new24hCm'), new48hCm: cm('new48hCm'), new72hCm: cm('new72hCm'), new7dCm: cm('new7dCm') };
  return out.baseCm != null || RESORT_WINDOWS.some(([k]) => out[k] != null) || out.new24hCm != null ? out : null;
}

/** The GFS model's past snowfall (`modelSnow`, 2.1.0) as `[{ date, summitCm, baseCm }]` oldest first, or null. */
export function readModelSnow(m) {
  if (!m || typeof m !== 'object' || !Array.isArray(m.days)) return null;
  const cm = (x) => (Number.isFinite(x) && x >= 0 ? x : null);
  const days = m.days.filter((d) => d && isDate(d.date)).map((d) => ({ date: d.date, summitCm: cm(d.summitCm), baseCm: cm(d.baseCm) }))
    .sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  return days.length ? days : null;
}

/** The model's snowfall days up to `today`: 5 cm at a site on the date, or over it and the day before (1 cm on the date). */
function modelSnowDays(days, today) {
  const out = [];
  days.forEach((d, i) => {
    if (d.date > today) return;
    const prev = i > 0 && daysFrom(days[i - 1].date, d.date) === 1 ? days[i - 1] : null;
    // two days together count only when the snow went on into this date (1 cm or more of it on the date)
    const counts = (k) => (d[k] ?? 0) >= MODEL_SNOW_CM || ((d[k] ?? 0) >= MODEL_SNOW_DATE_CM && (d[k] ?? 0) + (prev?.[k] ?? 0) >= MODEL_SNOW_CM);
    if (counts('summitCm') || counts('baseCm')) out.push(d.date);
  });
  return out;
}

/** Dates the resort's report says had under 5 cm (its 24 h, 48 h, 72 h or 7 day window): the model's days there are dropped. */
function resortDryDates(resort) {
  const out = new Set();
  if (!resort) return out;
  const windows = [['new24hCm', 0], ...RESORT_WINDOWS];
  for (const [k, back] of windows) {
    if (resort[k] == null || resort[k] >= SNOWFALL_DAY_CM) continue;
    for (let n = 0; n <= back; n++) out.add(new Date(dayMs(resort.date) - n * 864e5).toISOString().slice(0, 10));
  }
  return out;
}

/** Snowfall (cm) per local date and site from hourly blocks, the history first, then the forecast. */
function snowByDate(history, weather, firstTime) {
  const out = new Map();
  const add = (block, site, keep) => {
    const h = block?.hourly;
    if (!h?.time) return;
    h.time.forEach((time, i) => {
      const cm = h.snowfall?.[i];
      if (!Number.isFinite(cm) || !keep(time)) return;
      const date = time.slice(0, 10);
      const day = out.get(date) ?? { upper: 0, base: 0 };
      day[site] += cm;
      out.set(date, day);
    });
  };
  add(history?.summit, 'upper', (t) => !firstTime || t < firstTime);
  add(history?.base, 'base', (t) => !firstTime || t < firstTime);
  add(weather?.summit, 'upper', () => true);
  add(weather?.base, 'base', () => true);
  return out;
}

/**
 * What the day's surface knows about the snow on the ground, per date: `{ age, ageExact, depthCm, depthSource, ageShift,
 * thinShift, ageSource }`; an empty map when no measured depth, no analysis, no resort report and no model snowfall is
 * given (the score stays 1.10.0).
 */
export function snowpackByDate({ weather, history, snowpack, snowDepth, resortSnow, modelSnow, today, dates }) {
  const analysis = readAnalysis(snowpack);
  const measured = readDepth(snowDepth);
  const resort = readResort(resortSnow);
  const model = readModelSnow(modelSnow);
  if (!analysis && !measured && !resort && !model) return new Map();
  const firstTime = (weather?.summit?.hourly?.time ?? weather?.base?.hourly?.time)?.[0];
  const snow = snowByDate(history, weather, firstTime);

  // snowfall days known before day 0: hours of the history (and of today), then rises of the analysed depth
  const snowDays = new Set([...snow].filter(([, v]) => Math.max(v.upper, v.base) >= SNOWFALL_DAY_CM).map(([d]) => d));
  const series = analysis && Math.max(analysis.baseCm ?? 0, analysis.summitCm ?? 0) >= ANALYSIS_AGE_MIN_CM ? analysis.series : [];
  for (let i = 1; i < series.length; i++) {
    const a = series[i - 1], b = series[i];
    if (daysFrom(a.date, b.date) !== 1) continue;
    const rise = Math.max((b.baseCm ?? -Infinity) - (a.baseCm ?? Infinity), (b.summitCm ?? -Infinity) - (a.summitCm ?? Infinity));
    if (rise >= DEPTH_RISE_CM) snowDays.add(b.date);
  }
  if (measured && measured.change24h >= DEPTH_RISE_CM && daysFrom(measured.date, today) <= 1) snowDays.add(measured.date);
  if (resort && resort.new24hCm >= SNOWFALL_DAY_CM) snowDays.add(resort.date);
  // the model's snowfall days (2.1.0); then the resort's own report replaces every estimate inside its windows: a date it
  // says had under 5 cm is no snowfall day, whichever estimate (history hours, analysis, station, model) said so
  if (model) for (const d of modelSnowDays(model, today)) snowDays.add(d);
  for (const d of resortDryDates(resort)) if (!(resort.new24hCm >= SNOWFALL_DAY_CM && d === resort.date)) snowDays.delete(d);
  // with no snowfall day found, the age is at least the days the data covers (the resort's 7 days without 5 cm included)
  const earliest = [...snow.keys(), ...series.map((p) => p.date), ...(model ?? []).map((p) => p.date)].filter((d) => d <= today).sort()[0] ?? today;
  // (only from a report of today or yesterday: the hours since it are in the history, so a snowfall since would be seen)
  const dryWeek = resort?.new7dCm != null && resort.new7dCm < SNOWFALL_DAY_CM && daysFrom(resort.date, today) >= 0 && daysFrom(resort.date, today) <= 1;
  const covered = Math.max(daysFrom(earliest, today), dryWeek ? 7 + daysFrom(resort.date, today) : 0);
  // the resort saying 5 cm or more fell inside a window caps the age at that window, whatever the hours say
  const window = resort ? RESORT_WINDOWS.find(([k]) => resort[k] >= SNOWFALL_DAY_CM) : null;
  const capAt = (date) => (window ? window[1] + daysFrom(resort.date, date) : Infinity);

  // depth at the base on day 0: the resort's own report, a station, the analysis' base cell, an analysis labelled as one (SNOWGRID)
  let depthCm = null, depthSource = null;
  const fresh = (d) => d && daysFrom(d, today) <= DEPTH_MAX_AGE_DAYS && daysFrom(d, today) >= -1;
  if (resort?.baseCm != null && fresh(resort.date)) [depthCm, depthSource] = [resort.baseCm, 'resort'];
  else if (measured && !measured.analysis && fresh(measured.date)) [depthCm, depthSource] = [measured.cm, 'station'];
  else if (analysis && Number.isFinite(analysis.baseCm) && fresh(analysis.date)) [depthCm, depthSource] = [analysis.baseCm, 'analysis'];
  else if (measured && fresh(measured.date)) [depthCm, depthSource] = [measured.cm, 'analysis'];

  // the screens mark the age as a model estimate when nothing but the model's snowfall was given
  const ageSource = analysis || measured || resort ? 'data' : 'model';
  const out = new Map();
  let lastSnow = [...snowDays].filter((d) => d <= today).sort().at(-1) ?? null;
  let addedCm = 0;
  for (const date of [...dates].sort()) {
    if (date < today) continue;
    const day = snow.get(date);
    if (day && Math.max(day.upper, day.base) >= SNOWFALL_DAY_CM) lastSnow = date;
    const age = Math.min(lastSnow ? daysFrom(lastSnow, date) : covered + daysFrom(today, date), capAt(date));
    const depth = depthCm == null ? null : depthCm + SETTLED_SHARE * addedCm;
    const ageShift = AGE_SHIFT(age);
    const thinShift = depth == null || !THIN_IN_SCORE ? 0 : THIN_MAX[depthSource] * THIN_SHARE(depth);
    out.set(date, { age, ageExact: !!lastSnow, ageSource, depthCm: depth, depthSource, ageShift, thinShift });
    // snow forecast for this day builds the base for the days after it (settled to SETTLED_SHARE)
    if (day) addedCm += day.base || day.upper;
  }
  return out;
}

/**
 * Surface points taken off at one site and hour: the age part fades with fresh snow on top and with a crust or a wet
 * surface (already scored), the thin-cover part does not. Both together are kept to `SHIFT_MAX`.
 */
export function surfaceShift(pack, state) {
  if (!pack) return null;
  const age = pack.ageShift * Math.exp(-state.fresh / 6) * Math.max(0, 1 - state.crust / AGE_FADE_FULL) * Math.max(0, 1 - state.wet / AGE_FADE_FULL);
  const total = Math.min(SHIFT_MAX, age + pack.thinShift);
  const scale = age + pack.thinShift > 0 ? total / (age + pack.thinShift) : 0;
  return { age: age * scale, thin: pack.thinShift * scale };
}
