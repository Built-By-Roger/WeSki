// Estimated snow on the ground at a US resort's base and summit, from NOAA NOHRSC's SNODAS snow analysis (issue #562):
// the `snowpack` field of /api/weather (worker/sources/snodas.js). Pure helpers, no screen code, so the forecast engine
// can read the same values. This is an analysis, never a measurement: the measured depth stays the history's `snowDepth`.
//
//   { source: 'snodas', date: 'YYYY-MM-DD', baseCm, summitCm, series: [{ date, baseCm, summitCm }] }   oldest first

const DAY = 86400e3;
const DAY_RE = /^\d{4}-\d\d-\d\d$/;
export const SNOWPACK_MAX_AGE_DAYS = 2;
const cm = (x) => (Number.isFinite(x) && x >= 0 && x <= 1000 ? Math.round(x) : null);

/** The time of a day's analysis: SNODAS is a snapshot at 06:00 UTC. */
export const snowpackTime = (date) => Date.parse(`${date}T06:00:00Z`);

/** The server's `snowpack` checked and copied, or null: not an object, no usable newest value, or over 2 days old. */
export function validSnowpack(sp, now = Date.now()) {
  if (!sp || typeof sp !== 'object' || sp.source !== 'snodas' || !DAY_RE.test(sp.date ?? '')) return null;
  const at = snowpackTime(sp.date);
  if (!(now - at <= SNOWPACK_MAX_AGE_DAYS * DAY) || at > now + DAY) return null;
  const series = (Array.isArray(sp.series) ? sp.series : [])
    .filter((d) => DAY_RE.test(d?.date ?? '') && d.date <= sp.date)
    .map((d) => ({ date: d.date, baseCm: cm(d.baseCm), summitCm: cm(d.summitCm) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
    .slice(-14);
  const baseCm = cm(sp.baseCm), summitCm = cm(sp.summitCm);
  if (baseCm == null && summitCm == null) return null;
  return { source: 'snodas', date: sp.date, baseCm, summitCm, series };
}

/** The value of `site` ('base' or 'summit') on `date`, or null. */
export function snowpackOn(sp, date, site) {
  const d = sp?.series?.find((x) => x.date === date);
  return d ? d[`${site}Cm`] : null;
}

const shift = (date, days) => new Date(Date.parse(`${date}T00:00:00Z`) + days * DAY).toISOString().slice(0, 10);

/** The change at `site` over the last `days` days (newest minus `days` before), or null when either day is missing. */
export function snowpackChange(sp, site, days = 7) {
  const now = sp?.[`${site}Cm`];
  const then = sp ? snowpackOn(sp, shift(sp.date, -days), site) : null;
  return now == null || then == null ? null : now - then;
}

/**
 * Whole days since the depth at `site` last rose by at least `minCm` from one day to the next within the series (0 when
 * it rose on the newest day), or null when the series shows no such rise. A rise in the analysis means new snow; a fall
 * is melt, settling or wind.
 */
export function daysSinceSnow(sp, site, minCm = 2) {
  const s = sp?.series ?? [];
  for (let n = s.length - 1; n > 0; n--) {
    const a = s[n - 1][`${site}Cm`], b = s[n][`${site}Cm`];
    if (a != null && b != null && b - a >= minCm && shift(s[n - 1].date, 1) === s[n].date) {
      return Math.round((Date.parse(`${sp.date}T00:00:00Z`) - Date.parse(`${s[n].date}T00:00:00Z`)) / DAY);
    }
  }
  return null;
}
