// The powder alert's rule (issue #1020, docs/POWDER_ALERTS.md): is enough new snow coming by the next morning, and is it
// news? Pure functions, shared by the phone (src/powderalerts.js) and the server's evening check (worker/powder.js).
import { snowBefore, MIN_SNOW_HOURS } from './forecast/daystats.js';

export const MORNING_HOUR = 9;          // new snow is counted up to 9:00, when the forecast's ski day starts
export const MAX_AGE_HOURS = 12;        // an older forecast says nothing about tonight
export const MAX_MOUNTAINS = 10;
const SAME_SNOWFALL_DAYS = 2;

/** The amounts offered, in centimetres, for each unit; the third is where it starts (15 cm or 6 in). */
export const AMOUNTS = { metric: [5, 10, 15, 20, 30, 50], imperial: [2, 4, 6, 8, 12, 20].map((n) => n * 2.54) };
const nearest = (list, cm) => list.reduce((a, b) => (Math.abs(b - cm) < Math.abs(a - cm) ? b : a));
/** The offered amount closest to one picked earlier, perhaps in the other unit; the starting one when none was. */
export const amountFor = (cm, units) => { const list = AMOUNTS[units] ?? AMOUNTS.metric; return Number.isFinite(cm) ? nearest(list, cm) : list[2]; };
export const validAmount = (cm) => Number.isFinite(cm) && Object.values(AMOUNTS).flat().some((x) => Math.abs(x - cm) < 0.01);

const DAY = 864e5;
const dayMs = (date) => Date.parse(`${date}T00:00:00Z`);
/** The morning the snow is counted up to: today's before 9:00, else tomorrow's. `local`: {date, hour} at the mountain. */
export const nextMorning = ({ date, hour }) => (hour < MORNING_HOUR ? date : new Date(dayMs(date) + DAY).toISOString().slice(0, 10));

/**
 * New snow in the 24 hours up to that morning, from the forecast and its history (`{weather, history}` in the app's
 * shape): {cm, hours}, where hours counts the known ones, or null when the forecast is too old or says nothing. At the summit; at the
 * base when the summit has no figures. Only the hourly forecast is read, never `weather.outlook`.
 */
export function snowByMorning(forecast, morning, ageHours) {
  if (!forecast?.weather || !(ageHours <= MAX_AGE_HOURS)) return null;
  const until = `${morning}T${String(MORNING_HOUR).padStart(2, '0')}:00`;
  const summit = snowBefore(forecast, 'summit', until);
  const got = summit.hours ? summit : snowBefore(forecast, 'base', until);
  return got.hours ? got : null;
}

/** 'yes', 'no' or 'unknown'. The known hours alone may reach the amount; staying under it needs enough known hours. */
export function reaches(snow, cm) {
  if (!snow) return 'unknown';
  if (snow.cm >= cm - 0.05) return 'yes';   // 0.05: adding 24 rounded hours
  return snow.hours >= MIN_SNOW_HOURS ? 'no' : 'unknown';
}

/**
 * Alert or not. `last`: the last morning that reached the amount at this mountain (null for none). Returns {alert, last}, with
 * the value to remember. The same snowfall goes on until a morning stays under the amount, or two days pass.
 */
export function decide(snow, cm, morning, last = null) {
  const now = reaches(snow, cm);
  if (now === 'unknown') return { alert: false, last };
  if (now === 'no') return { alert: false, last: last && last >= morning ? last : null };
  const going = !!last && dayMs(morning) - dayMs(last) <= SAME_SNOWFALL_DAYS * DAY;
  return { alert: !going, last: last && last > morning ? last : morning };
}
