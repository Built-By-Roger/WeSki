// One day's weather for its box in the Forecast table: which picture, high and low, new snow, rain and wind. Pure. Raw
// metric values; the screen formats them. Only what the forecast already has: a value that is missing stays null.
import { sitesOf } from './daystats.js';

const FROM = 8, TO = 17;              // the picture and the wind are for the hours people ski
const MOST = 18;                      // a day of which fewer hours are known would show too little snow
const WET_CM = 1, WET_MM = 1;         // less than this over the day does not decide the picture
const num = (v) => typeof v === 'number' && Number.isFinite(v);
const sum = (xs) => (xs.length ? xs.reduce((a, b) => a + b, 0) : null);

/** The picture for a sky with nothing falling: the commonest one of the hours; null when none is known. */
function skyOf(codes) {
  const n = { sun: 0, part: 0, cloud: 0, fog: 0 };
  for (const c of codes) n[c === 0 ? 'sun' : c <= 2 ? 'part' : c === 45 || c === 48 ? 'fog' : 'cloud'] += 1;
  if (!codes.length) return null;
  // sun and cloud taking turns is a partly cloudy day, whichever has an hour more
  if (n.sun && n.cloud && n.sun + n.part >= codes.length / 3 && n.cloud + n.part >= codes.length / 3) return 'part';
  return Object.keys(n).reduce((a, b) => (n[b] > n[a] ? b : a));
}

const falling = (snow, rain) => (snow >= WET_CM && rain >= WET_MM ? 'mix' : snow >= WET_CM ? 'snow' : rain >= WET_MM ? 'rain' : null);

/** `{ icon, hi, lo, snow, rain, wind }` of a local date (YYYY-MM-DD), or null when the forecast does not cover it. */
export function dayWeather(forecast, date) {
  const h = forecast?.weather?.[sitesOf(forecast?.scored).main]?.hourly;
  if (!h?.time) return null;
  const at = h.time.flatMap((time, i) => (time.startsWith(date) ? [i] : []));
  const get = (key, idx = at) => idx.map((i) => h[key]?.[i]).filter(num);
  const temps = get('temperature_2m');
  if (temps.length < MOST) return null;
  const day = at.filter((i) => { const hour = +h.time[i].slice(11, 13); return hour >= FROM && hour < TO; });
  const codes = get('weather_code', day), wind = get('wind_speed_10m', day);
  const whole = (key) => { const v = get(key); return v.length >= MOST ? sum(v) : null; };
  const snow = whole('snowfall'), rain = whole('rain');
  return {
    icon: codes.some((c) => c >= 95) ? 'storm' : falling(snow, rain) ?? skyOf(codes),
    hi: Math.max(...temps), lo: Math.min(...temps), snow, rain, wind: wind.length ? Math.max(...wind) : null,
  };
}

const mid = (range) => (range ? (range[0] + range[1]) / 2 : null);

/** The same for a day of the outlook (outlookDays): the middle of the two models. No picture on a dry day when no cloud is known. */
export function farWeather(day) {
  const s = day.summit;
  const cloud = mid(s.cloud), sky = cloud == null ? null : cloud < 20 ? 'sun' : cloud < 70 ? 'part' : 'cloud';
  return { icon: falling(mid(s.snow), mid(s.rain)) ?? sky, hi: mid(s.tMax), lo: mid(s.tMin), snow: mid(s.snow), rain: mid(s.rain), wind: mid(s.wind) };
}

/** What each picture is called, in words the app has. */
export const ICON_WORDS = { sun: 'Clear', part: 'Partly cloudy', cloud: 'Overcast', fog: 'Fog', rain: 'Rain', snow: 'Snow', mix: 'Mixed', storm: 'Thunderstorm' };

const SUN = '<circle cx="16" cy="16" r="6.5" fill="#ffc83d"/><g stroke="#ffc83d" stroke-width="2.4" stroke-linecap="round"><path d="M16 3.5v3M16 25.5v3M3.5 16h3M25.5 16h3M7.2 7.2l2.1 2.1M22.7 22.7l2.1 2.1M7.2 24.8l2.1-2.1M22.7 9.3l2.1-2.1"/></g>';
const CLOUD = 'M9.5 25a5.5 5.5 0 0 1-.6-10.97A7.5 7.5 0 0 1 23.3 13.2 6 6 0 0 1 23 25z';
const HIGH = `<path d="${CLOUD}" transform="translate(0 -6)" class="wx-cloud"/>`;
const flake = (x, y) => `<path d="M${x} ${y - 2.6}v5.2M${x - 2.25} ${y - 1.3}l4.5 2.6M${x - 2.25} ${y + 1.3}l4.5-2.6" class="wx-flake"/>`;
const drop = (x, y) => `<path d="M${x + 0.9} ${y - 2.6}l-1.8 5.2" class="wx-drop"/>`;
const PICTURES = {
  sun: SUN,
  part: `<g transform="translate(5.5 -3.5) scale(.86)">${SUN}</g><path d="${CLOUD}" transform="translate(-1.5 2.5)" class="wx-cloud"/>`,
  cloud: `<path d="${CLOUD}" transform="translate(5 -6) scale(.86)" class="wx-cloud back"/><path d="${CLOUD}" transform="translate(-1.5 2)" class="wx-cloud"/>`,
  fog: `${HIGH}<path d="M6 23h20M9 27.5h14" class="wx-fog"/>`,
  rain: HIGH + drop(10, 25) + drop(16, 25) + drop(22, 25),
  snow: HIGH + flake(9.5, 24.5) + flake(16, 27) + flake(22.5, 24.5),
  mix: HIGH + drop(10, 25) + flake(16, 26) + drop(22, 25),
  storm: `${HIGH}<path d="M17.5 18l-5 6.5h4l-1.5 5.5 5.5-7.5h-4z" fill="#ffc83d"/>`,
};

/** The picture as an SVG, '' for none. Hidden from screen readers: the box says it in words. */
export const weatherIcon = (icon) => (PICTURES[icon] ? `<svg class="wx-ic" viewBox="0 0 32 32" fill="none" aria-hidden="true">${PICTURES[icon]}</svg>` : '');
