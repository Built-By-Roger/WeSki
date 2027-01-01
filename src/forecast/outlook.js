// Days 8 to 15 (issue #1014): the server's `outlook` field as ranges a screen can show. Pure, no network.
// The field and its limits: docs/FORECAST_SOURCES.md, "Days 8 to 15". Their estimated score is made in farscore.js.

// each range runs from the lowest `lo` to the highest `hi` of the models that know the day
const RANGES = { snow: ['snowCm', 'snowCm'], rain: ['rainMm', 'rainMm'], tMin: ['tMin', 'tMin'], tMax: ['tMax', 'tMax'], wind: ['windMax', 'windMax'], frz: ['frzMin', 'frzMax'], cloud: ['cloud', 'cloud'] };

function siteRanges(sites) {
  const known = (k) => sites.map((s) => s?.[k]).filter(Number.isFinite);
  return Object.fromEntries(Object.entries(RANGES).map(([name, [lo, hi]]) => {
    const a = known(lo), b = known(hi);
    return [name, a.length && b.length ? [Math.min(...a), Math.max(...b)] : null];
  }));
}

/**
 * `[{ date, summit, base, models, rough: true }]`, oldest first. summit and base: `{ snow, rain, tMin, tMax, wind, frz, cloud }`,
 * each `[lowest, highest]` over the models (cm, mm, °C, °C, m/s, m above the sea, %) or null when no model knows it. `models`
 * is how many models know the day's snow: with 1 the two ends are equal because there is nothing to compare, not because
 * the forecast is sure. A day no model knows anything about is left out; anything malformed gives [].
 */
export function outlookDays(outlook) {
  if (outlook?.v !== 1 || !Array.isArray(outlook.days)) return [];
  return outlook.days.filter((d) => /^\d{4}-\d\d-\d\d$/.test(d?.date) && d.models && typeof d.models === 'object').map((d) => {
    const models = Object.values(d.models);
    return {
      date: d.date,
      summit: siteRanges(models.map((m) => m?.summit)),
      base: siteRanges(models.map((m) => m?.base)),
      models: models.filter((m) => Number.isFinite(m?.summit?.snowCm) || Number.isFinite(m?.base?.snowCm)).length,
      rough: true,
    };
  }).filter((d) => [d.summit, d.base].some((s) => Object.values(s).some(Boolean)));
}

/** The first days up to `count` in all: the calendar's own dates, then the outlook's days after them, oldest first. */
export function laterDates(dates, outlooks, count = 15) {
  const last = dates.at(-1);
  return last ? [...new Set(outlooks.flatMap(outlookDays).filter((d) => d.date > last && d.summit.snow).map((d) => d.date))].sort().slice(0, Math.max(0, count - dates.length)) : [];
}

/** A range as text: "5 – 12 cm", one value when both ends read the same, "–" when unknown. */
export function rangeText(range, fmt) {
  if (!range) return '–';
  const [a, b] = range.map(fmt);
  if (a === b) return a;
  const unit = /[^\d.,\s<-][^\d]*$/.exec(b)?.[0];   // the unit is said once
  return `${unit && a.endsWith(unit) ? a.slice(0, -unit.length).trimEnd() : a} – ${b}`;
}

/** Snow (cm) or rain (mm) of an outlook day at height z (m), as [lowest, highest]: even between base and summit. null when unknown. */
const at = (what) => (day, z, top, bot) => {
  const s = day?.summit?.[what], b = day?.base?.[what];
  if (!s || !b) return null;
  const f = top > bot ? Math.min(1, Math.max(0, (z - bot) / (top - bot))) : 1;
  return [0, 1].map((i) => b[i] + (s[i] - b[i]) * f);
};
export const outlookSnowAt = at('snow'), outlookRainAt = at('rain');
