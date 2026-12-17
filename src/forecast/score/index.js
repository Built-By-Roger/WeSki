import { ASSUMED_HOURS, daysBetween, scoreDay } from './day.js';
import { scoreHours } from './hour.js';
import { applyModels } from './models.js';
import { SCORING_VERSION } from './version.js';
import { addRanges, mergeEnsemble, firstDateOf } from './ensemble.js';
import { snowpackByDate } from './snowpack.js';
import { snowmakingHoursByDate } from './snowmaking.js';

export { SCORING_VERSION } from './version.js';
export { roundHalfUp, ASSUMED_HOURS, DAY_WEIGHTS, WINDOW_HOURS, MIN_HOURS_WITH_DATA, detailLevel, DETAIL_MAX_DAYS_AHEAD } from './day.js';
export { WEIGHTS } from './components.js';
export { ALL_CODES, CODES } from './codes.js';
export { RANGE_DAYS, SCENARIOS, ensembleDates, mergeEnsemble } from './ensemble.js';

const GROOM_LOOKBACK_MS = 24 * 3600e3;
const labelMs = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10), +t.slice(11, 13), +t.slice(14, 16) || 0);

function groomedHours(grooming, weather) {
  const first = (weather?.summit?.hourly?.time ?? weather?.base?.hourly?.time)?.[0];
  const hours = new Set();
  for (const g of grooming ?? []) {
    if (first && g.at < first && labelMs(first) - labelMs(g.at) <= GROOM_LOOKBACK_MS) hours.add(first);
    else hours.add(`${g.at.slice(0, 13)}:00`);
  }
  return hours;
}

const biggestGap = (a, b) => Math.max(...[a, b].filter(Number.isFinite), -Infinity);

/** How far the weather model's own ground height is from the resort's, in metres, or null when the source does not say. */
export function elevationMismatch(resort, gridElevation) {
  const gap = biggestGap(Math.abs((gridElevation?.summit ?? NaN) - resort.top), Math.abs((gridElevation?.base ?? NaN) - resort.base));
  return Number.isFinite(gap) ? gap : null;
}

/** What the engine reads about the source from an `/api/weather` response, so a caller only passes `history`. `opts` wins. */
function sourceInputs(resort, weather, opts) {
  return {
    ageHours: opts.ageHours ?? weather?.ageHours ?? null,
    fetchAgeHours: opts.fetchAgeHours ?? null,
    stale: opts.stale ?? weather?.stale ?? false,
    resolutionKm: opts.resolutionKm ?? weather?.resolutionKm ?? null,
    elevationMismatchM: opts.elevationMismatchM ?? elevationMismatch(resort, weather?.gridElevation),
  };
}

/** The dates of a weather answer's hours, in order. */
const datesOf = (weather) => [...new Set((weather?.summit?.hourly?.time ?? weather?.base?.hourly?.time ?? []).map((t) => t.slice(0, 10)))];

/** Score 2.0's snow on the ground per date (snowpack.js): empty, so every score is 1.10.0's, without snow data or model snowfall. */
function snowpackOf(weather, opts, today) {
  const snowpack = opts.snowpack ?? weather?.snowpack ?? null;
  const snowDepth = opts.snowDepth ?? opts.history?.snowDepth ?? null;
  const modelSnow = opts.modelSnow ?? weather?.modelSnow ?? null;
  return snowpackByDate({ weather, history: opts.history, snowpack, snowDepth, resortSnow: opts.resortSnow, modelSnow, today, dates: datesOf(weather) });
}

function scoreCore(resort, weather, opts) {
  const window = opts.hours ? { from: opts.hours.from, to: opts.hours.to, assumed: !!opts.hours.assumed } : { ...ASSUMED_HOURS, assumed: true };
  const groomedAt = groomedHours(opts.grooming, weather);
  const packs = snowpackOf(weather, opts, opts.today ?? datesOf(weather)[0]);
  const { rows, sites, history } = scoreHours(resort, weather ?? {}, groomedAt, opts.history, packs);
  const dates = [...new Set(rows.map((r) => r.date))];
  const today = opts.today ?? dates[0];
  const closures = opts.closures ?? {};
  const source = sourceInputs(resort, weather, opts);
  const snowmaking = snowmakingHoursByDate(weather, dates);
  const days = dates.map((date) =>
    scoreDay({
      date,
      rows: rows.filter((r) => r.date === date),
      window,
      single: sites.mode === 'single',
      closure: closures[date],
      daysAhead: daysBetween(today, date),
      season: opts.season,
      liftHolds: opts.liftHolds,
      alerts: opts.alerts ?? weather?.alerts ?? [],
      groomed: rows.some((r) => r.date === date && groomedAt.has(r.time)),
      history,
      snowpack: packs.get(date) ?? null,
      snowmakingHours: snowmaking.get(date) ?? 0,
      ...source,
    }));
  const inputs = { ...source, historyHours: history.hours, observedHours: history.observed };
  const day0 = packs.get(today);
  if (day0) inputs.snowpack = { age: day0.age, ageExact: day0.ageExact, ageSource: day0.ageSource, depthCm: day0.depthCm, depthSource: day0.depthSource };
  return { version: SCORING_VERSION, resortId: resort.id, siteMode: sites.mode, siteReason: sites.reason, ageHours: source.ageHours, hours: window, inputs, days };
}

/**
 * Scores a forecast. With `weather.ensemble` (MeteoSwiss, Swiss resorts) the ensemble's central hours replace the main
 * source's from day 6 on, and the days it covers get `range: { low, high }` and `uncertainty` (half the range).
 */
export function scoreForecast(resort, weather, opts = {}) {
  const today = opts.today ?? firstDateOf(weather);
  const merged = weather?.ensemble ? mergeEnsemble(weather, today) : null;
  const out = merged ? addRanges(scoreCore(resort, merged.weather, opts), weather, today, (w) => scoreCore(resort, w, opts)) : scoreCore(resort, weather, opts);
  if (!weather?.models?.length) return out;
  // Each second model is scored with the same options; its days only move confidence (docs/FORECAST_SCORING.md, "Second models").
  // the snow on the ground is the mountain's, not the model's: each model is scored with the same snow data (2.1.0)
  const modelOpts = { ...opts, today, resolutionKm: undefined, elevationMismatchM: undefined, snowpack: opts.snowpack ?? weather.snowpack, modelSnow: opts.modelSnow ?? weather.modelSnow };
  return applyModels(out, weather.models, (w) => scoreCore(resort, w, modelOpts));
}
