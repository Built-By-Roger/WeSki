// Estimated snow depth at a US resort's base and summit from NOAA NOHRSC's SNODAS snow analysis (issue #562). The daily
// GitHub job (tools/snow/snodas.py, .github/workflows/snow-analysis.yml) keeps one small file in R2 (the MAPS bucket) at
// forecast/snow/snodas.json.gz (the test site reads preview/forecast/snow/), holding the last 14 days of every US
// catalog resort. Reading it costs one R2 read, kept in this Worker's memory for an hour.
//
// This is an analysis, not a measurement: the app labels it as an estimate and never puts it in the measured depth's
// place (docs/FORECAST_SOURCES.md, "Estimated snow depth"). Nothing is answered when the newest day is over MAX_AGE_H old.
import { r2Text } from './models.js';

const TTL_S = 3600;
const HOUR = 3600e3;
// The newest day is the 06:00 UTC snapshot, posted at about 14:00 UTC, so it is normally 8 to 32 hours old; older than
// 2 days means the job has missed a day and nothing is answered.
export const MAX_AGE_H = 48;
const keyOf = (env) => `${env?.SNOW_PREFIX || 'forecast/snow'}/snodas.json.gz`;
const cm = (x) => (Number.isInteger(x) && x >= 0 && x <= 1000 ? x : null);
const DAY_RE = /^\d{4}-\d\d-\d\d$/;

let parsed = { text: null, doc: null };

/**
 * The `snowpack` field of `/api/weather` for a resort, or null:
 *   { source: 'snodas', date: 'YYYY-MM-DD', baseCm, summitCm, series: [{ date, baseCm, summitCm }] }
 * `date` is the newest day (its 06:00 UTC snapshot), `baseCm`/`summitCm` its depths (null where the analysis has none),
 * `series` the last 14 days oldest first, analysis values only. Null when there is no file, the resort is not in it (not
 * in the USA), both of the newest values are missing, or the newest day is more than MAX_AGE_H old.
 */
export async function snowpackFor(env, id, now = Date.now(), read = r2Text) {
  try {
    const text = await read(env, keyOf(env), TTL_S);
    if (!text) return null;
    if (parsed.text !== text) parsed = { text, doc: JSON.parse(text) };
    const doc = parsed.doc;
    if (doc.v !== 1 || !DAY_RE.test(doc.newest) || !Array.isArray(doc.days) || doc.days.at(-1) !== doc.newest) return null;
    const at = Date.parse(`${doc.newest}T06:00:00Z`);
    if (!(now - at <= MAX_AGE_H * HOUR) || at > now + HOUR) return null;
    const pair = Object.hasOwn(doc.resorts || {}, id) ? doc.resorts[id] : null;
    if (!Array.isArray(pair)) return null;
    const series = doc.days.map((date, n) => ({ date: String(date), baseCm: cm(pair[0]?.[n]), summitCm: cm(pair[1]?.[n]) }))
      .filter((d) => DAY_RE.test(d.date));
    const last = series.at(-1);
    if (!last || last.date !== doc.newest || (last.baseCm == null && last.summitCm == null)) return null;
    return { source: 'snodas', date: last.date, baseCm: last.baseCm, summitCm: last.summitCm, series };
  } catch (e) {
    console.error('snow analysis read failed', { id, message: e.message });
    return null;
  }
}
