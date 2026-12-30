// The estimated scores for days 8 to 15 (src/forecast/farscore.js; docs/FORECAST_SCORING.md, "Estimated scores for days 8 to 15").
import { describe, it, expect } from 'vitest';
import { dayHours, farDays } from '../src/forecast/farscore.js';
import { scoredDay, sortRows, topPickId } from '../src/forecast/watchlist.js';

const DAY = { snowCm: 4, rainMm: 0, tMin: -10, tMax: -2, windMax: 5 };
const RESORT = { id: 'x', name: 'X', tz: 'America/Denver', lat: 39.6, lon: -106.4, top: 3500, base: 2500 };
const date = (n) => new Date(Date.UTC(2027, 0, n)).toISOString().slice(0, 10);
const near = () => {   // 1 to 7 January, hour by hour
  const days = Array.from({ length: 7 }, (_, i) => dayHours({ ...DAY, snowCm: 0 }, date(i + 1)));
  return { hourly: Object.fromEntries(Object.keys(days[0]).map((k) => [k, days.flatMap((d) => d[k])])) };
};
const weather = (days) => ({ summit: near(), base: near(), outlook: { v: 1, days } });
const day = (n, models) => ({ date: date(n), models: Object.fromEntries(Object.entries(models).map(([id, v]) => [id, { summit: v, base: v }])) });
const far = (days, opts) => farDays(RESORT, weather(days), date(7), { today: date(1), ...opts });

describe('a day\'s figures as hours', () => {
  it('keep the day\'s totals, its high and its low', () => {
    const h = dayHours({ ...DAY, rainMm: 5 }, date(8)), sum = (a) => a.reduce((x, y) => x + y, 0);
    expect(h.time).toHaveLength(24);
    expect(sum(h.snowfall)).toBeCloseTo(4, 6);
    expect([Math.min(...h.temperature_2m), Math.max(...h.temperature_2m)].map((v) => +v.toFixed(6))).toEqual([-10, -2]);
    expect(h.temperature_2m[14]).toBeCloseTo(-2, 6);
    expect(h.weather_code.filter((c) => c === 61)).toHaveLength(4);
    expect(h.apparent_temperature[14]).toBeLessThan(-2);
  });
});

describe('the estimated days', () => {
  it('average the models, and use the one that knows the day when the other does not', () => {
    const calm = DAY, gale = { ...DAY, windMax: 30 }, none = { ...DAY, snowCm: null };
    const [both] = far([day(8, { gfs: calm, ecmwf: gale })]), [a] = far([day(8, { gfs: calm })]), [b] = far([day(8, { ecmwf: gale })]);
    expect(both).toMatchObject({ date: date(8), status: 'ok', estimate: true, models: 2, uncertainty: null, confidence: { level: 'Low' } });
    expect(both.score).toBeCloseTo((a.score + b.score) / 2, 6);
    expect(a.score).toBeGreaterThan(b.score);
    expect(far([day(8, { gfs: calm, ecmwf: none })])[0]).toMatchObject({ models: 1, score: a.score });
  });

  it('nothing where no model knows the day, before the last scored day, or with no outlook', () => {
    expect(far([day(7, { gfs: DAY }), day(9, { gfs: { ...DAY, tMin: null } })])).toEqual([]);
    expect(farDays(RESORT, { summit: near(), base: near() }, date(7))).toEqual([]);
    expect(farDays(RESORT, weather([day(8, { gfs: DAY })]), undefined)).toEqual([]);
  });

  it('more fresh snow is a better day, warm rain a worse one', () => {
    const score = (v) => far([day(8, { gfs: { ...DAY, ...v } })])[0].score;
    expect(score({ snowCm: 25 })).toBeGreaterThan(score({ snowCm: 0 }));
    expect(score({ snowCm: 0, rainMm: 15, tMin: 2, tMax: 7 })).toBeLessThan(score({ snowCm: 0 }) - 20);
  });
});

describe('in the calendar', () => {
  const row = (id, score) => ({ resort: { id }, forecast: { scored: { days: [{ date: date(8), status: 'insufficient' }], far: [{ date: date(8), status: 'ok', estimate: true, score, confidence: { level: 'Low' } }] } } });
  it('an estimated day replaces an hour of a next day, can be sorted by, and is never a top pick', () => {
    const rows = [row('a', 60), row('b', 80)];
    expect(scoredDay(rows[0].forecast, date(8)).score).toBe(60);
    expect(sortRows(rows, date(8)).map((r) => r.resort.id)).toEqual(['b', 'a']);
    expect(topPickId(rows, date(8))).toBeNull();
  });
});
