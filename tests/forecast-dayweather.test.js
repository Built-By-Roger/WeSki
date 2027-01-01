// The weather in each day's box of the Forecast table (src/forecast/dayweather.js).
import { describe, it, expect } from 'vitest';
import { dayWeather, farWeather, weatherIcon, ICON_WORDS } from '../src/forecast/dayweather.js';
import { t } from '../src/i18n.js';

const D = '2027-01-05';
const hours = (n, f) => Array.from({ length: n }, (_, i) => f(i));
const forecast = (over = {}, n = 24) => ({ scored: {}, weather: { summit: { hourly: {
  time: hours(n, (i) => `${D}T${String(i).padStart(2, '0')}:00`), temperature_2m: hours(n, (i) => -10 + i / 2), snowfall: hours(n, () => 0), rain: hours(n, () => 0),
  wind_speed_10m: hours(n, (i) => (i === 3 ? 30 : 5)), weather_code: hours(n, () => 0), ...over } } } });

describe('a day\'s weather', () => {
  it('high and low of the day, the wind of the hours people ski', () => {
    expect(dayWeather(forecast(), D)).toEqual({ icon: 'sun', hi: 1.5, lo: -10, snow: 0, rain: 0, wind: 5 });
  });
  it('what falls decides the picture, a trace does not', () => {
    const icon = (snow, rain, code = 3) => dayWeather(forecast({ snowfall: hours(24, () => snow / 24), rain: hours(24, () => rain / 24), weather_code: hours(24, () => code) }), D).icon;
    expect([icon(5, 0), icon(0, 5), icon(5, 5), icon(0.4, 0), icon(5, 0, 95)]).toEqual(['snow', 'rain', 'mix', 'cloud', 'storm']);
  });
  it('sun and cloud taking turns is partly cloudy; the night does not count', () => {
    expect(dayWeather(forecast({ weather_code: hours(24, (i) => (i % 2 ? 0 : 3)) }), D).icon).toBe('part');
    expect(dayWeather(forecast({ weather_code: hours(24, (i) => (i < 8 || i > 16 ? 45 : 0)) }), D).icon).toBe('sun');
  });
  it('a day only partly known, or missing numbers, are never filled in', () => {
    expect(dayWeather(forecast({}, 10), D)).toBeNull();
    expect(dayWeather(forecast(), '2027-01-06')).toBeNull();
    expect(dayWeather(undefined, D)).toBeNull();
    expect(dayWeather(forecast({ snowfall: hours(24, () => null), weather_code: hours(24, () => null) }), D)).toMatchObject({ icon: null, snow: null });
  });
  it('a day of the outlook: the middle of the two models, and no made-up sky', () => {
    const day = (snow, rain, cloud = null) => farWeather({ summit: { snow, rain, tMin: [-9, -7], tMax: [-2, 0], wind: null, cloud } });
    expect(day([0, 6], [0, 0])).toEqual({ icon: 'snow', hi: -1, lo: -8, snow: 3, rain: 0, wind: null });
    expect(day([0, 0], [0, 0]).icon).toBeNull();
    expect([[0, 10], [30, 60], [80, 100]].map((c) => day([0, 0], [0, 0], c).icon)).toEqual(['sun', 'part', 'cloud']);
  });
  it('every picture is drawn and has a word', () => {
    for (const [icon, word] of Object.entries(ICON_WORDS)) { expect(weatherIcon(icon)).toContain('<svg'); expect(t(word)).toBeTruthy(); }
    expect(weatherIcon(null)).toBe('');
  });
});
