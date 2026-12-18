import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { scoreForecast } from '../src/forecast/score/index.js';
import { dayStats, newSnowBefore, holdRisk, sitesOf } from '../src/forecast/daystats.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/${name}.json`, import.meta.url), 'utf8'));
const RESORT = { id: 'test', lat: 44.5, lon: -72.8, baseLat: 44.45, baseLon: -72.7, top: 1116, base: 399, tz: 'America/New_York' };
const forecastOf = (name, edit = (w) => w) => {
  const weather = edit(fixture(name));
  return { weather, scored: scoreForecast(RESORT, weather) };
};

describe('day view key stats (#547)', () => {
  it('reads the figures from the forecast: coldest feels-like, strongest gust, lowest visibility', () => {
    const f = forecastOf('real-stowe-2026-11-22');
    const day = f.scored.days[1];
    const st = dayStats(f, day);
    const ski = day.hours.filter((h) => h.ski && h.score != null).map((h) => f.weather.summit.hourly.time.indexOf(h.time));
    const at = (site, k) => ski.map((i) => f.weather[site].hourly[k][i]);
    expect(st.site).toBe('summit');
    expect(st.feels.main).toBe(Math.min(...at('summit', 'apparent_temperature')));
    expect(st.feels.other).toBe(Math.min(...at('base', 'apparent_temperature')));
    expect(st.gust.ms).toBe(Math.max(...at('summit', 'wind_gusts_10m')));
    expect(st.visibility).toBe(Math.min(...at('summit', 'visibility'), ...at('base', 'visibility')));
    expect(st.surface.share).toBeGreaterThan(0);
    expect(st.sunHours).toBeGreaterThanOrEqual(0);
  });

  it('counts new snow only when the 24 hours before the lifts open are covered', () => {
    const f = forecastOf('real-stowe-2026-11-22');
    const first = f.weather.summit.hourly.time[0];
    expect(newSnowBefore(f, 'summit', first)).toBe(null);            // nothing before the first hour: no number
    const t = f.weather.summit.hourly.time;
    const nine = t.findIndex((x, i) => i >= 24 && x.endsWith('T09:00'));
    const sum = f.weather.summit.hourly.snowfall.slice(nine - 24, nine).reduce((a, b) => a + b, 0);
    expect(newSnowBefore(f, 'summit', t[nine])).toBeCloseTo(sum, 6);
  });

  it('leaves a figure out when the source does not have it', () => {
    const f = forecastOf('scenario-clear-groomer', (w) => {
      for (const site of ['summit', 'base']) { w[site].hourly.visibility = w[site].hourly.visibility.map(() => null); delete w[site].hourly.weather_code; }
      return w;
    });
    const st = dayStats(f, f.scored.days[0]);
    expect(st.visibility).toBe(null);
    expect(st.sunHours).toBe(null);
    expect(dayStats(f, { hours: [] })).toBe(null);
  });

  it('words the predicted lift-hold risk and picks the site of a one-estimate mountain', () => {
    expect([null, 0, 0.3, 0.9].map(holdRisk)).toEqual([null, 'unlikely', 'possible', 'likely']);
    expect(sitesOf({ siteMode: 'single', siteReason: 'base_missing' })).toEqual({ main: 'summit', other: null });
    expect(sitesOf({ siteMode: 'single', siteReason: 'small_vertical' })).toEqual({ main: 'base', other: null });
  });
});
