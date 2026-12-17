// Snowmaking weather (2.2.0, issue #587): a day note only, shown the same way at every mountain, never a score change.
// docs/FORECAST_SCORING.md, "Snowmaking weather (2.2.0)".

export const SNOWMAKING_WET_BULB_C = -2.5;
export const SNOWMAKING_MIN_HOURS = 4;
export const SNOWMAKING_FROM_HOUR = 18; // the evening before
export const SNOWMAKING_TO_HOUR = 9; // the day itself, exclusive

/** Stull's (2011) wet-bulb temperature in °C from the air temperature (°C) and relative humidity (%), never above the air. */
export function wetBulb(t, rh) {
  const r = Math.min(100, Math.max(5, rh));
  const tw = t * Math.atan(0.151977 * Math.sqrt(r + 8.313659)) + Math.atan(t + r) - Math.atan(r - 1.676331)
    + 0.00391838 * r ** 1.5 * Math.atan(0.023101 * r) - 4.686035;
  return Math.min(t, tw);
}

/** Whether an hour is cold and dry enough for snow guns. An hour with no humidity counts only when the air alone is cold enough. */
export function snowmakingHour(t, rh) {
  if (!Number.isFinite(t)) return false;
  if (t <= SNOWMAKING_WET_BULB_C) return true;
  return Number.isFinite(rh) && rh > 0 && wetBulb(t, rh) <= SNOWMAKING_WET_BULB_C;
}

const prevDate = (d) => new Date(Date.UTC(+d.slice(0, 4), +d.slice(5, 7) - 1, +d.slice(8, 10) - 1)).toISOString().slice(0, 10);
const hh = (h) => String(h).padStart(2, '0');

/** Hours from 18:00 the evening before to 09:00 on each date that suit snowmaking at the base, by date. Only hours in the forecast count. */
export function snowmakingHoursByDate(weather, dates) {
  const h = weather?.base?.hourly?.time ? weather.base.hourly : weather?.summit?.hourly;
  const out = new Map();
  if (!h?.time) return out;
  for (const date of dates) {
    const from = `${prevDate(date)}T${hh(SNOWMAKING_FROM_HOUR)}`, to = `${date}T${hh(SNOWMAKING_TO_HOUR)}`;
    let n = 0;
    h.time.forEach((time, i) => {
      if (time >= from && time < to && snowmakingHour(h.temperature_2m?.[i], h.relative_humidity_2m?.[i])) n++;
    });
    out.set(date, n);
  }
  return out;
}

/** The day note, or null under the minimum. */
export const snowmakingNote = (hours) => (hours >= SNOWMAKING_MIN_HOURS ? { code: 'NT_SNOWMAKING', params: [hours] } : null);
