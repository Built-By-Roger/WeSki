// The key numbers of a day for the day view's tiles (issue #547). Only data the forecast already has: a value that is
// missing stays null and its tile is left out. Raw metric values; the screen formats them.

const NEW_SNOW_HOURS = 24;
export const MIN_SNOW_HOURS = 20;        // of the 24 hours before the lifts open, at least this many must have a snowfall value
const SUNNY = new Set([0, 1, 2]); // weather codes for clear or partly cloudy (worker/weather-util.js codeFrom)
const HOLD_POSSIBLE = 0.2, HOLD_LIKELY = 0.6;

const labelMs = (t) => Date.UTC(+t.slice(0, 4), +t.slice(5, 7) - 1, +t.slice(8, 10), +t.slice(11, 13));
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);

/** The weather key ('summit' or 'base') of the site a figure is read from, and the other one when both are scored. */
export function sitesOf(scored) {
  if (scored?.siteMode === 'single') return { main: scored.siteReason === 'base_missing' ? 'summit' : 'base', other: null };
  return { main: 'summit', other: 'base' };
}

function column(block, key) {
  const h = block?.hourly;
  if (!h?.time) return new Map();
  return new Map(h.time.map((time, i) => [time.slice(0, 13), num(h[key]?.[i])]));
}

/** Values of one weather field at the ski hours of the day, for one site. */
function atSkiHours(weather, site, key, ski) {
  const col = column(weather?.[site], key);
  return ski.map((h) => col.get(h.time.slice(0, 13)) ?? null);
}

const minOf = (xs) => { const v = xs.filter((x) => x != null); return v.length ? Math.min(...v) : null; };
const maxOf = (xs) => { const v = xs.filter((x) => x != null); return v.length ? Math.max(...v) : null; };

/** Snow in the 24 hours before a local time, from the saved history and the forecast together: {cm, hours}, the sum of
 *  the hours that have a value and how many those are. */
export function snowBefore(forecast, site, until) {
  const byHour = new Map();
  for (const block of [forecast.history?.[site], forecast.weather?.[site]]) {
    for (const [hour, v] of column(block, 'snowfall')) if (v != null) byHour.set(hour, v);
  }
  const end = labelMs(until);
  let cm = 0, hours = 0;
  for (const [hour, v] of byHour) {
    const ms = labelMs(hour);
    if (ms < end && ms >= end - NEW_SNOW_HOURS * 3600e3) { cm += v; hours += 1; }
  }
  return { cm, hours };
}

/** Snow in the 24 hours before the first ski hour, or null when too many of them are unknown. */
export function newSnowBefore(forecast, site, firstSkiTime) {
  const { cm, hours } = snowBefore(forecast, site, firstSkiTime);
  return hours >= MIN_SNOW_HOURS ? cm : null;
}

/** The commonest snow surface over the ski hours at one site, and the share of hours it covers. */
function surfaceOf(ski, siteKey) {
  const counts = new Map();
  let total = 0;
  for (const h of ski) {
    const code = h[siteKey]?.surface?.code;
    if (!code) continue;
    counts.set(code, (counts.get(code) ?? 0) + 1);
    total += 1;
  }
  if (!total) return null;
  const [code, n] = [...counts].sort((a, b) => b[1] - a[1])[0];
  return { code, share: n / total };
}

export function holdRisk(maxHold) {
  if (maxHold == null) return null;
  return maxHold >= HOLD_LIKELY ? 'likely' : maxHold >= HOLD_POSSIBLE ? 'possible' : 'unlikely';
}

export function dayStats(forecast, day) {
  const ski = (day?.hours ?? []).filter((h) => h.ski && h.score != null);
  if (!ski.length) return null;
  const { weather } = forecast;
  const { main, other } = sitesOf(forecast.scored);
  const engineSite = (site) => (forecast.scored?.siteMode === 'single' ? (ski.some((h) => h.base) ? 'base' : 'upper') : site === 'summit' ? 'upper' : 'base');
  const feelsMain = minOf(atSkiHours(weather, main, 'apparent_temperature', ski));
  const feelsOther = other ? minOf(atSkiHours(weather, other, 'apparent_temperature', ski)) : null;
  const gust = maxOf(atSkiHours(weather, main, 'wind_gusts_10m', ski));
  const vis = minOf([...atSkiHours(weather, main, 'visibility', ski), ...(other ? atSkiHours(weather, other, 'visibility', ski) : [])]);
  const codes = atSkiHours(weather, main, 'weather_code', ski);
  const known = codes.filter((c) => c != null);
  const holds = ski.map((h) => num(h.hold));
  return {
    site: main,
    single: !other,
    newSnow: newSnowBefore(forecast, main, ski[0].time),
    surface: surfaceOf(ski, engineSite(main)),
    feels: feelsMain == null ? null : { main: feelsMain, other: feelsOther },
    gust: gust == null ? null : { ms: gust, risk: holdRisk(maxOf(holds)), confirmed: (day.liftHolds ?? []).length > 0 },
    visibility: vis,
    sunHours: known.length * 2 >= ski.length ? known.filter((c) => SUNNY.has(c)).length : null,
  };
}
