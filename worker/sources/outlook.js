// The rough outlook for days 8 to 15 (issue #1014): the `outlook` field of /api/weather for a listed resort. It comes from
// the "-long" files of the scheduled model job (tools/models/extract.py), apart from the 7 day forecast, its scores and
// its history, which never read it. Shape and rules: docs/FORECAST_SOURCES.md, "Days 8 to 15".
//
// A day's value is null (unknown) unless the model covers the whole local day; it is never a partial total and never 0
// for "not known". Rain or snow is decided hour by hour as in worker/sources/models.js (cellHours).

import { LAPSE } from '../weather-util.js';
import { MODEL_SOURCES, cellHours, r2Text, readModel } from './models.js';

const HOUR = 3600e3;
const FIRST_DAY = 8;
const LAST_DAY = 15;
const MAX_AGE_H = 48; // two or three missed 12-hourly runs; an older run is not used

const round = (x, d) => (x == null ? null : Math.round(x * 10 ** d) / 10 ** d);
const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 24 * HOUR).toISOString().slice(0, 10);

/** The UTC hours of each local date from `now`'s date (day 1) to day 15: Map of date -> [ms]. One formatter, so it is cheap. */
export function localDays(tz, now) {
  const f = new Intl.DateTimeFormat('en-CA', { timeZone: tz, year: 'numeric', month: '2-digit', day: '2-digit' });
  const start = Math.floor(now / HOUR) * HOUR;
  const today = f.format(start);
  const days = new Map(Array.from({ length: LAST_DAY }, (_, i) => [addDays(today, i), []]));
  for (let ms = start - 25 * HOUR; ms < start + (LAST_DAY + 1) * 24 * HOUR; ms += HOUR) days.get(f.format(ms))?.push(ms);
  return days;
}

const span = (values, pick) => (values.length && values.every((v) => v != null) ? pick(...values) : null);
const sum = (...a) => a.reduce((n, v) => n + v, 0);

/** Lowest and highest 0 °C level (m above the sea) at the run's 6-hourly times in a local day, null unless all are known. */
function freezing(cell, m, hours) {
  const at = hours.filter((ms) => ms % (6 * HOUR) === 0).map((ms) => cell.z0?.[m.zeroSteps?.indexOf((ms - m.runMs) / HOUR)] ?? null);
  return { frzMin: span(at, Math.min), frzMax: span(at, Math.max) };
}

/** One model at one site for some local days: [{ snowCm, rainMm, tMin, tMax, windMax, frzMin, frzMax, cloud }], metric. */
function siteDays(cell, m, days, alt) {
  const dT = cell.z == null ? null : (cell.z - alt) * LAPSE;
  const grid = days.flat();
  const hourly = cellHours(cell, m.steps, m.runMs, grid, alt);
  let from = 0;
  return days.map((hours) => {
    const hs = hourly.slice(from, from += hours.length);
    // the model's own highest and lowest of each 6 hours, on the day that holds the middle of the 6 hours
    const blocks = hours.filter((ms) => ms % (6 * HOUR) === 3 * HOUR).map((ms) => m.steps.indexOf((ms + 3 * HOUR - m.runMs) / HOUR));
    const temps = (key) => blocks.map((k) => (cell[key]?.[k] == null || dT == null ? null : cell[key][k] / 10 + dT));
    return {
      snowCm: round(span(hs.map((h) => h.snow), sum), 1),
      rainMm: round(span(hs.map((h) => h.rain), sum), 1),
      tMin: round(span(temps('n'), Math.min), 1),
      tMax: round(span(temps('x'), Math.max), 1),
      windMax: round(span(hs.map((h) => h.wind), Math.max), 1),
      ...freezing(cell, m, hours),
      cloud: round(span(hs.slice(8, 17).map((h) => h.cloud), (...v) => sum(...v) / v.length), 0),   // the ski hours' average, null from files made before it was taken
    };
  });
}

/** How far apart the models are, per value: highest minus lowest, null unless at least two models know it. */
function spreadOf(sites) {
  return Object.fromEntries(Object.keys(sites[0]).map((k) => {
    const known = sites.map((s) => s[k]).filter((v) => v != null);
    return [k, known.length > 1 ? round(Math.max(...known) - Math.min(...known), 1) : null];
  }));
}

/** The `outlook` field for a listed resort, or null when R2 holds no recent long run for it. */
export async function outlookFor(env, { id, place }, now = Date.now(), read = r2Text) {
  const models = (await Promise.all(MODEL_SOURCES.map(async (src) => {
    try {
      const m = await readModel(env, `${src.id}-long`, id, now, read, MAX_AGE_H);
      return m?.summit && m.base ? { ...m, id: src.id } : null;
    } catch (e) {
      console.error('long model read failed', { model: src.id, message: e.message });
      return null;
    }
  }))).filter(Boolean);
  if (!models.length) return null;

  const all = [...localDays(place.tz, now)];
  const late = all.slice(FIRST_DAY - 1);
  const hours = late.map(([, h]) => h);
  const byModel = models.map((m) => ({ id: m.id, summit: siteDays(m.summit, m, hours, place.top), base: siteDays(m.base, m, hours, place.base) }));
  const gfs = models.find((m) => m.zeroSteps);
  return {
    v: 1,
    rough: true,
    models: models.map((m) => ({ id: m.id, label: m.label, family: m.family, run: m.run, resolutionKm: m.km })),
    days: late.map(([date], i) => ({
      date,
      models: Object.fromEntries(byModel.map((m) => [m.id, { summit: m.summit[i], base: m.base[i] }])),
      spread: { summit: spreadOf(byModel.map((m) => m.summit[i])), base: spreadOf(byModel.map((m) => m.base[i])) },
    })),
    // days 1 to 7, GFS only: an extra, never the 7 day forecast's own freezing level
    freezing: gfs ? { source: gfs.id, days: all.slice(0, FIRST_DAY - 1).map(([date, h]) => ({ date, summit: freezing(gfs.summit, gfs, h), base: freezing(gfs.base, gfs, h) })) } : null,
  };
}
