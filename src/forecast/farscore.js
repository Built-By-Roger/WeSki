// An estimated ski score for the days after the hourly forecast, up to day 15 (docs/FORECAST_SCORING.md, "Estimated scores for
// days 8 to 15"). The two long models give daily figures only: each day is spread over its 24 hours and scored by the same
// engine, once for each model, and the score is their average. Pure, no network.
import { scoreForecast } from './score/index.js';

const KEYS = ['time', 'temperature_2m', 'apparent_temperature', 'snowfall', 'wind_speed_10m', 'wind_gusts_10m', 'weather_code', 'visibility'];
const NEEDS = ['snowCm', 'rainMm', 'tMin', 'tMax', 'windMax'];
const WARMEST = 14;                       // the hour of the day's high
const WIND = 0.8, GUST = 1.5;             // the wind of the ski hours from the day's strongest; gusts from that wind
const SNOW_RATE = 0.8, RAIN_RATE = 1.6;   // cm and mm an hour while it falls
const NOTES = new Set(['NT_OUT_OF_SEASON', 'NT_VERY_COLD']);   // the others need real hours

const chill = (t, ms) => (t <= 10 && ms * 3.6 > 4.8 ? 13.12 + 0.6215 * t - 11.37 * (ms * 3.6) ** 0.16 + 0.3965 * t * (ms * 3.6) ** 0.16 : t);
const known = (v) => !!v && NEEDS.every((k) => Number.isFinite(v[k]));
/** Is it falling in hour h, when it falls for n hours spread evenly over the day? */
const falls = (h, n) => Math.floor(((h + 1) * n) / 24) > Math.floor((h * n) / 24);

/** A day's figures ({snowCm, rainMm, tMin, tMax, windMax}) as 24 hours in the engine's shape. */
export function dayHours(v, date) {
  const out = Object.fromEntries(KEYS.map((k) => [k, []]));
  const snowHours = Math.min(24, Math.ceil(v.snowCm / SNOW_RATE)), rainHours = v.rainMm >= 1 ? Math.min(24, Math.ceil(v.rainMm / RAIN_RATE)) : 0;
  const wind = v.windMax * WIND;
  for (let h = 0; h < 24; h++) {
    const t = v.tMin + ((v.tMax - v.tMin) * (1 + Math.cos(((h - WARMEST) / 12) * Math.PI))) / 2;
    const snow = falls(h, snowHours) ? v.snowCm / snowHours : 0;
    const row = [`${date}T${String(h).padStart(2, '0')}:00`, t, chill(t, wind), snow, wind, wind * GUST, falls(h, rainHours) ? (v.rainMm / rainHours > 4 ? 63 : 61) : snow ? 73 : 3, null];
    KEYS.forEach((k, i) => out[k].push(row[i]));
  }
  return out;
}

/** The hours of a site before a date, then the estimated days. */
const joined = (block, from, days) => {
  const h = block?.hourly, cut = h?.time ? h.time.filter((x) => x.slice(0, 10) < from).length : 0;
  return { hourly: Object.fromEntries(KEYS.map((k) => [k, [...(h ? h.time.slice(0, cut).map((_, i) => h[k]?.[i] ?? null) : []), ...days.flatMap((d) => d[k])]])) };
};

/**
 * The outlook's days after the date `after`, each like the engine's day but only with what an estimate can say:
 * [{date, status: 'ok' | 'closed', estimate: true, score, models, notes, ...}], oldest first. A day no model knows whole
 * is left out. opts: what scoreForecast gets for the days before.
 */
export function farDays(resort, weather, after, opts = {}) {
  const outlook = weather?.outlook;
  if (outlook?.v !== 1 || !Array.isArray(outlook.days) || !after) return [];
  const late = outlook.days.filter((d) => d?.date > after && d.models);
  const byDate = new Map();
  for (const id of new Set(late.flatMap((d) => Object.keys(d.models)))) {
    const days = late.filter((d) => known(d.models[id]?.summit) && known(d.models[id]?.base));
    if (!days.length) continue;
    const site = (key) => joined(weather[key], days[0].date, days.map((d) => dayHours(d.models[id][key], d.date)));
    const out = scoreForecast(resort, { summit: site('summit'), base: site('base'), snowpack: weather.snowpack, modelSnow: weather.modelSnow }, opts);
    for (const { date } of days) {
      const day = out.days.find((d) => d.date === date);
      if (day?.status === 'ok' || day?.status === 'closed') byDate.set(date, [...(byDate.get(date) ?? []), day]);
    }
  }
  return [...byDate].sort(([a], [b]) => (a < b ? -1 : 1)).map(([date, days]) => {
    const closed = days.find((d) => d.status === 'closed');
    if (closed) return { ...closed, estimate: true };
    const notes = [...new Map(days.flatMap((d) => d.notes).filter((n) => NOTES.has(n.code)).map((n) => [n.code, n])).values()];
    return { date, status: 'ok', estimate: true, score: days.reduce((s, d) => s + d.score, 0) / days.length, models: days.length, uncertainty: null, confidence: { level: 'Low' }, notes, hours: [], factors: [], explain: null };
  });
}
