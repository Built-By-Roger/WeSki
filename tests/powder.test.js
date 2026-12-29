// The powder alert's rule (src/powder.js, issue #1020): enough new snow by 9:00 the next morning, once per snowfall.
import { describe, it, expect } from 'vitest';
import { AMOUNTS, amountFor, decide, nextMorning, reaches, snowByMorning, validAmount } from '../src/powder.js';
import { newSnowBefore } from '../src/forecast/daystats.js';

/** Hourly snowfall from `from` (local midnight) on; `at(i)` gives hour i's value. */
const hourly = (from, n, at) => ({ hourly: { time: Array.from({ length: n }, (_, i) => new Date(Date.parse(from + 'T00:00Z') + i * 3600e3).toISOString().slice(0, 16)), snowfall: Array.from({ length: n }, (_, i) => at(i)) } });
const M = '2027-01-11';   // counted from 9:00 on the 10th to 9:00 on the 11th: hours 9 to 32
const of = (at, more = {}) => ({ weather: { summit: hourly('2027-01-10', 168, at), base: hourly('2027-01-10', 168, () => 0) }, ...more });

describe('new snow by the next morning', () => {
  it('counts the 24 hours up to 9:00, the same as the day view', () => {
    const f = of((i) => (i >= 9 && i < 33 ? 1 : 50));
    expect(snowByMorning(f, M, 1)).toEqual({ cm: 24, hours: 24 });
    expect(newSnowBefore(f, 'summit', `${M}T09:00`)).toBe(24);
  });
  it('the next morning is today’s before 9:00 and tomorrow’s after, also over a month’s end', () => {
    expect(nextMorning({ date: '2027-01-31', hour: 8 })).toBe('2027-01-31');
    expect(nextMorning({ date: '2027-01-31', hour: 9 })).toBe('2027-02-01');
  });
  it('unknown hours are not zero: no alert and no "no" from too few hours, an alert when the known ones are enough', () => {
    const few = snowByMorning(of((i) => (i >= 20 && i < 30 ? 1 : null)), M, 1);
    expect(few).toEqual({ cm: 10, hours: 10 });
    expect(reaches(few, 15)).toBe('unknown');
    expect(reaches(few, 10)).toBe('yes');
    expect(reaches({ cm: 3, hours: 20 }, 15)).toBe('no');
    expect(reaches({ cm: 0, hours: 19 }, 15)).toBe('unknown');
  });
  it('hours already past come from the history', () => {
    const f = of((i) => (i < 18 ? null : 0.5), { history: { summit: hourly('2027-01-10', 18, () => 1) } });
    expect(snowByMorning(f, M, 1)).toEqual({ cm: 9 + 7.5, hours: 24 });
  });
  it('uses the base only when the summit has no figures', () => {
    const f = of(() => null);
    f.weather.base = hourly('2027-01-10', 168, () => 1);
    expect(snowByMorning(f, M, 1).cm).toBe(24);
    f.weather.summit = undefined;
    expect(snowByMorning(f, M, 1).cm).toBe(24);
  });
  it('an old forecast, one of unknown age, and none at all say nothing', () => {
    const f = of(() => 1);
    for (const age of [12.1, NaN, undefined]) expect(snowByMorning(f, M, age)).toBeNull();
    expect(snowByMorning(null, M, 1)).toBeNull();
    expect(snowByMorning(of(() => null), M, 1).hours).toBe(24);   // the base's zeros are known
    expect(reaches(null, 5)).toBe('unknown');
  });
  it('never reads the rough outlook', () => {
    const f = of(() => 0);
    Object.defineProperty(f.weather, 'outlook', { get() { throw new Error('the outlook was read'); } });
    expect(snowByMorning(f, M, 1).cm).toBe(0);
  });
});

describe('one message per snowfall', () => {
  const day = (n) => `2027-01-${String(n).padStart(2, '0')}`;
  const run = (snows) => { let last = null; return snows.map((s, i) => { const d = decide(s, 15, day(i + 1), last); last = d.last; return d.alert; }); };
  const yes = { cm: 20, hours: 24 }, no = { cm: 2, hours: 24 };
  it('a storm of several days is told once, the next storm again', () => {
    expect(run([no, yes, yes, yes, yes, no, yes])).toEqual([false, true, false, false, false, false, true]);
  });
  it('an evening without an answer does not end a storm, and does not silence the next one for long', () => {
    expect(run([yes, null, yes])).toEqual([true, false, false]);
    expect(run([yes, null, null, yes])).toEqual([true, false, false, true]);
  });
  it('the same morning is told once, also when the forecast wavers in between', () => {
    const a = decide(yes, 15, day(5)), b = decide(no, 15, day(5), a.last), c = decide(yes, 15, day(5), b.last);
    expect([a.alert, b.alert, c.alert]).toEqual([true, false, false]);
  });
  it('exactly the amount counts, in spite of rounding', () => {
    expect(reaches({ cm: 0.1 * 150 - 1e-9, hours: 24 }, 15)).toBe('yes');
  });
});

describe('the amounts', () => {
  it('start at 15 cm or 6 in and follow the units', () => {
    expect(amountFor(undefined, 'metric')).toBe(15);
    expect(amountFor(undefined, 'imperial')).toBeCloseTo(15.24);
    expect(amountFor(15.24, 'metric')).toBe(15);
    expect(amountFor(30, 'imperial')).toBeCloseTo(30.48);
    for (const cm of Object.values(AMOUNTS).flat()) expect(validAmount(cm)).toBe(true);
    for (const cm of [0, 1, NaN, '15', null, 1e9]) expect(validAmount(cm)).toBe(false);
  });
});
