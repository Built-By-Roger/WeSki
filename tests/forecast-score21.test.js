// Score 2.1: the snow age for every mountain from the GFS model's own past snowfall (issue #582; docs/FORECAST_SCORING.md,
// "Snow age for every mountain (2.1.0)"). The model never gives a base depth, never raises a score and never raises confidence.
import { describe, it, expect } from 'vitest';
import { scoreForecast } from '../src/forecast/score/index.js';
import { snowpackByDate, readModelSnow, MODEL_SNOW_CM } from '../src/forecast/score/snowpack.js';
import { WEIGHTS } from '../src/forecast/score/components.js';

const RESORT = { id: 'test', top: 1116, base: 399 };
const pad = (n) => String(n).padStart(2, '0');
const calm = { t: -8, feels: -12, snow: 0, wind: 3, gust: 5, vis: 20000, code: 0 };
const TODAY = '2026-01-10';
const dateAfter = (date, n) => new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10) + n)).toISOString().slice(0, 10);
const dayTimes = (date) => Array.from({ length: 24 }, (_, h) => `${date}T${pad(h)}:00`);
function site(times) {
  const col = (k) => times.map(() => calm[k]);
  return { hourly: { time: times, temperature_2m: col('t'), apparent_temperature: col('feels'), snowfall: col('snow'), wind_speed_10m: col('wind'), wind_gusts_10m: col('gust'), visibility: col('vis'), weather_code: col('code') } };
}
const forecastOf = (days) => { const t = Array.from({ length: days }, (_, i) => dateAfter(TODAY, i)).flatMap(dayTimes); return { summit: site(t), base: site(t) }; };
const historyOf = (days) => { const t = Array.from({ length: days }, (_, i) => dateAfter(TODAY, i - days)).flatMap(dayTimes); return { summit: site(t), base: site(t) }; };
// the model's 14 days before day 0 plus day 0, with snow (cm at the summit) on the given days back
const modelSnow = (snow = {}) => ({
  source: 'gfs', label: 'NOAA GFS', km: 25, run: '2026-01-10T00:00Z',
  days: Array.from({ length: 15 }, (_, i) => { const back = 14 - i; return { date: dateAfter(TODAY, -back), summitCm: snow[back] ?? 0, baseCm: 0 }; }),
});

describe('Score 2.1 (snow age for every mountain)', () => {
  it('a mountain with only the model gets the age, marked as the model', () => {
    const weather = forecastOf(7);
    const history = historyOf(4);
    const before = scoreForecast(RESORT, weather, { today: TODAY, history });
    const after = scoreForecast(RESORT, weather, { today: TODAY, history, modelSnow: modelSnow() });
    const d0 = after.days[0];
    expect(d0.snowpack).toMatchObject({ age: 14, ageExact: false, ageSource: 'model', depthCm: null, thinShift: 0 });
    expect(before.days[0].score - d0.score).toBeCloseTo(WEIGHTS.surface * 12, 6);
    expect(d0.explain.code).toBe('EX_OLD_SNOW');
    expect(after.inputs.snowpack).toMatchObject({ age: 14, ageSource: 'model' });
  });

  it('dates snowfall by one day of 5 cm or two days together', () => {
    const one = snowpackByDate({ weather: forecastOf(1), modelSnow: modelSnow({ 6: MODEL_SNOW_CM }), today: TODAY, dates: [TODAY] });
    expect(one.get(TODAY)).toMatchObject({ age: 6, ageExact: true });
    const two = snowpackByDate({ weather: forecastOf(1), modelSnow: modelSnow({ 6: 3, 5: 3 }), today: TODAY, dates: [TODAY] });
    expect(two.get(TODAY).age).toBe(5);
    const thin = snowpackByDate({ weather: forecastOf(1), modelSnow: modelSnow({ 6: 3, 4: 3 }), today: TODAY, dates: [TODAY] });
    expect(thin.get(TODAY).ageExact).toBe(false);
  });

  it("the resort's report removes the model's snowfall days it says were dry, and its windows still cap the age", () => {
    const resortSnow = { date: dateAfter(TODAY, -1), baseCm: 80, new24hCm: 0, new48hCm: 0, new72hCm: 0, new7dCm: 2 };
    const dry = snowpackByDate({ weather: forecastOf(1), modelSnow: modelSnow({ 3: 10 }), resortSnow, today: TODAY, dates: [TODAY] });
    expect(dry.get(TODAY)).toMatchObject({ age: 14, ageSource: 'data', depthSource: 'resort' });
    const snowy = snowpackByDate({ weather: forecastOf(1), modelSnow: modelSnow(), resortSnow: { ...resortSnow, new72hCm: 20, new7dCm: 20 }, today: TODAY, dates: [TODAY] });
    expect(snowy.get(TODAY).age).toBe(3);
  });

  it('never raises a score or confidence, and stays inside the 2.0 bounds', () => {
    const weather = forecastOf(7);
    const history = historyOf(4);
    const before = scoreForecast(RESORT, weather, { today: TODAY, history });
    for (const m of [modelSnow(), modelSnow({ 2: 20 }), modelSnow({ 9: 6 })]) {
      const after = scoreForecast(RESORT, weather, { today: TODAY, history, modelSnow: m });
      after.days.forEach((d, i) => {
        expect(d.score).toBeLessThanOrEqual(before.days[i].score + 1e-9);
        expect(before.days[i].score - d.score).toBeLessThanOrEqual(WEIGHTS.surface * 12 + 1e-9);
        expect(d.confidence).toEqual(before.days[i].confidence);
      });
    }
  });

  it('the second models are scored with the same snow data', () => {
    const weather = forecastOf(3);
    const models = [{ id: 'gfs', label: 'NOAA GFS', family: 'gfs', independent: true, summit: weather.summit, base: weather.base }];
    const out = scoreForecast(RESORT, { ...weather, models, modelSnow: modelSnow() }, { today: TODAY, history: historyOf(4) });
    expect(out.days[0].models[0].score).toBeCloseTo(out.days[0].score, 6);
  });

  it('reads only a well-formed model snowfall', () => {
    expect(readModelSnow(null)).toBeNull();
    expect(readModelSnow({ days: 'x' })).toBeNull();
    expect(readModelSnow({ days: [{ date: 'bad' }] })).toBeNull();
    expect(readModelSnow({ days: [{ date: '2026-01-02', summitCm: -1, baseCm: 2 }, { date: '2026-01-01', summitCm: 1, baseCm: null }] }))
      .toEqual([{ date: '2026-01-01', summitCm: 1, baseCm: null }, { date: '2026-01-02', summitCm: null, baseCm: 2 }]);
  });
});
