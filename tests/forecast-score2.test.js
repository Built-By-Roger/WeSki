// Score 2.0: snow age and thin cover from measured or analysed snow depth (issue #564; docs/FORECAST_SCORING.md,
// "Snow on the ground (2.0.0)"). It can only lower a day, by at most 15 points, and changes nothing without the data.
import { describe, it, expect } from 'vitest';
import fs from 'node:fs';
import { scoreForecast, ALL_CODES, SCORING_VERSION } from '../src/forecast/score/index.js';
import { AGE_SHIFT, THIN_SHARE, THIN_MAX, SHIFT_MAX, snowpackByDate, surfaceShift, readAnalysis } from '../src/forecast/score/snowpack.js';
import { WEIGHTS } from '../src/forecast/score/components.js';
import { CODE_TEXT, codeText, fmtDepthCm } from '../src/forecast/text.js';
import en from '../src/i18n/en.js';
import { snowReport } from '../worker/resort-status.js';
import { statusToScoreOpts, assumedStatus } from '../src/forecast/status.js';

const fixture = (name) => JSON.parse(fs.readFileSync(new URL(`./fixtures/forecast/${name}`, import.meta.url)));
const RESORT = { id: 'test', top: 1116, base: 399 };
const pad = (n) => String(n).padStart(2, '0');
const calm = { t: -8, feels: -12, snow: 0, wind: 3, gust: 5, vis: 20000, code: 0 };
const dateAfter = (date, n) => new Date(Date.UTC(+date.slice(0, 4), +date.slice(5, 7) - 1, +date.slice(8, 10) + n)).toISOString().slice(0, 10);
const dayTimes = (date) => Array.from({ length: 24 }, (_, h) => `${date}T${pad(h)}:00`);

function site(times, at = () => ({})) {
  const rows = times.map((time, i) => ({ ...calm, ...at(i, time) }));
  const col = (k) => rows.map((r) => r[k]);
  return { hourly: { time: times, temperature_2m: col('t'), apparent_temperature: col('feels'), snowfall: col('snow'), wind_speed_10m: col('wind'), wind_gusts_10m: col('gust'), visibility: col('vis'), weather_code: col('code') } };
}
const TODAY = '2026-01-10';
function forecastOf(days, at) {
  const times = Array.from({ length: days }, (_, i) => dateAfter(TODAY, i)).flatMap(dayTimes);
  return { summit: site(times, at), base: site(times, at) };
}
function historyOf(days, at) {
  const times = Array.from({ length: days }, (_, i) => dateAfter(TODAY, i - days)).flatMap(dayTimes);
  return { summit: site(times, at), base: site(times, at) };
}
// an analysis with the same depth every day: no snowfall in its 14 days
const flatAnalysis = (baseCm, summitCm = baseCm + 40, days = 14) => ({
  source: 'snodas', date: dateAfter(TODAY, -1), baseCm, summitCm,
  series: Array.from({ length: days }, (_, i) => ({ date: dateAfter(TODAY, i - days), baseCm, summitCm })),
});
const station = (cm, extra = {}) => ({ cm, at: Date.UTC(2026, 0, 10, 6), analysis: false, change24h: 0, ...extra });
const withoutVersion = (out) => JSON.parse(JSON.stringify({ ...out, version: null }));

describe('Score 2.0 (snow on the ground)', () => {
  it('is version 2.1.0', () => expect(SCORING_VERSION).toBe('2.1.0'));

  it('without a measured depth or an analysis gives exactly the 1.10.0 output', () => {
    // every recorded fixture, scored with its history but without its snow depth, is unchanged in every field
    for (const name of ['real-stratton-2026-12-17.json', 'real-steamboat-2026-12-17.json']) {
      const { weather, history } = fixture(name);
      const plain = { summit: history.summit, base: history.base };
      const a = scoreForecast(RESORT, weather, { today: '2026-12-17', history: plain });
      const b = scoreForecast(RESORT, weather, { today: '2026-12-17', history: { ...plain, snowDepth: null }, snowpack: null });
      expect(withoutVersion(b)).toEqual(withoutVersion(a));
      expect(a.days.every((d) => !('snowpack' in d))).toBe(true);
      expect(a.inputs.snowpack).toBeUndefined();
    }
    const w = forecastOf(3);
    expect(snowpackByDate({ weather: w, today: TODAY, dates: [TODAY] }).size).toBe(0);
  });

  it('the curves are smooth, start where documented and stay inside their limits', () => {
    expect(AGE_SHIFT(0)).toBe(0);
    expect(AGE_SHIFT(3)).toBe(0);
    expect(AGE_SHIFT(10)).toBe(12);
    expect(AGE_SHIFT(30)).toBe(12);
    expect(AGE_SHIFT(7)).toBeCloseTo(7.277, 3);
    expect(THIN_SHARE(0)).toBe(1);
    expect(THIN_SHARE(15)).toBe(1);
    expect(THIN_SHARE(50)).toBe(0);
    expect(THIN_SHARE(30)).toBeCloseTo(0.606, 3);
    // no step: neighbouring inputs give neighbouring outputs, and both curves only move one way
    for (let x = 0; x < 60; x += 0.25) {
      expect(Math.abs(AGE_SHIFT(x + 0.25) - AGE_SHIFT(x))).toBeLessThan(0.75);
      expect(AGE_SHIFT(x + 0.25)).toBeGreaterThanOrEqual(AGE_SHIFT(x));
      expect(Math.abs(THIN_SHARE(x + 0.25) - THIN_SHARE(x))).toBeLessThan(0.02);
      expect(THIN_SHARE(x + 0.25)).toBeLessThanOrEqual(THIN_SHARE(x));
    }
    expect(AGE_SHIFT(30) + THIN_MAX.station).toBeLessThanOrEqual(SHIFT_MAX);
    expect(WEIGHTS.surface * SHIFT_MAX).toBeLessThanOrEqual(15);
  });

  it('fresh snow on top, a refrozen crust and a wet surface fade the age part, not the thin-cover part', () => {
    const day = { ageShift: 12, thinShift: 8 };
    expect(surfaceShift(day, { fresh: 0, crust: 0, wet: 0 })).toEqual({ age: 12, thin: 8 });
    expect(surfaceShift(day, { fresh: 6, crust: 0, wet: 0 }).age).toBeCloseTo(12 / Math.E, 6);
    expect(surfaceShift(day, { fresh: 0, crust: 0.5, wet: 0 })).toEqual({ age: 0, thin: 8 });
    expect(surfaceShift(day, { fresh: 0, crust: 0.25, wet: 0 }).age).toBeCloseTo(6, 6);
    expect(surfaceShift(day, { fresh: 0, crust: 0, wet: 0.6 })).toEqual({ age: 0, thin: 8 });
  });

  it('a long dry spell lowers a cold clear day, and the why says so', () => {
    const weather = forecastOf(7);
    const history = historyOf(4);
    const before = scoreForecast(RESORT, weather, { today: TODAY, history });
    const after = scoreForecast(RESORT, weather, { today: TODAY, history, snowpack: flatAnalysis(120) });
    const d0 = after.days[0];
    expect(d0.snowpack).toMatchObject({ age: 14, ageExact: false, depthCm: 120, depthSource: 'analysis', thinShift: 0 });
    expect(before.days[0].score - d0.score).toBeCloseTo(WEIGHTS.surface * 12, 6);
    expect(d0.explain).toEqual({ code: 'EX_OLD_SNOW', params: [14] });
    expect(d0.factors[0]).toMatchObject({ code: 'F_OLD_SNOW', params: [14], component: 'surface' });
    expect(d0.hours.find((h) => h.hour === 12).factor.code).toBe('F_OLD_SNOW');
    expect(before.days[0].explain.code).toBe('EX_GROOMED_FIRM_FAST');
  });

  it('the age comes from the history hours first, and forecast snow resets it', () => {
    // 8 cm two days before day 0 in the history; 10 cm forecast on day 3
    const history = historyOf(4, (_, t) => (t.startsWith(dateAfter(TODAY, -2)) && +t.slice(11, 13) < 8 ? { snow: 1 } : {}));
    const weather = forecastOf(7, (_, t) => (t.startsWith(dateAfter(TODAY, 3)) && +t.slice(11, 13) < 10 ? { snow: 1 } : {}));
    const out = scoreForecast(RESORT, weather, { today: TODAY, history, snowpack: flatAnalysis(120) });
    expect(out.days.map((d) => d.snowpack.age)).toEqual([2, 3, 4, 0, 1, 2, 3]);
    expect(out.days.every((d) => d.snowpack.ageExact)).toBe(true);
  });

  it('an analysis with almost no snow on the ground gives no age', () => {
    const days = snowpackByDate({ weather: forecastOf(1), history: historyOf(3), snowpack: flatAnalysis(0, 4), today: TODAY, dates: [TODAY] });
    expect(days.get(TODAY)).toMatchObject({ age: 3, ageExact: false, depthCm: 0, depthSource: 'analysis' });
  });

  it('a rise of the analysed depth counts as a snowfall day', () => {
    const pack = flatAnalysis(100);
    pack.series[10] = { ...pack.series[10], summitCm: pack.series[10].summitCm + 4 };
    const days = snowpackByDate({ weather: forecastOf(2), snowpack: pack, today: TODAY, dates: [TODAY, dateAfter(TODAY, 1)] });
    expect(days.get(TODAY)).toMatchObject({ age: 4, ageExact: true });
    expect(days.get(dateAfter(TODAY, 1)).age).toBe(5);
  });

  it('a thin base is a note beside the day, never a score change (2.1.0, comparable everywhere)', () => {
    const weather = forecastOf(3);
    const history = historyOf(4, (_, t) => (t.startsWith(dateAfter(TODAY, -1)) && +t.slice(11, 13) < 8 ? { snow: 1 } : {}));
    const base = scoreForecast(RESORT, weather, { today: TODAY, history }).days[0].score;
    const measured = scoreForecast(RESORT, weather, { today: TODAY, history, snowDepth: station(10) }).days[0];
    const analysed = scoreForecast(RESORT, weather, { today: TODAY, history, snowpack: { ...flatAnalysis(10), series: [] } }).days[0];
    expect(measured.snowpack).toMatchObject({ depthCm: 10, depthSource: 'station', age: 1, thinShift: 0 });
    expect(measured.score).toBeCloseTo(base, 9);
    expect(analysed.score).toBeCloseTo(base, 9);
    expect(measured.notes).toContainEqual({ code: 'NT_THIN_BASE', params: [10] });
    expect(measured.factors.map((f) => f.code)).not.toContain('F_THIN_BASE');
    const reported = scoreForecast(RESORT, weather, { today: TODAY, history, snowDepth: station(60), resortSnow: { date: TODAY, baseCm: 10 } }).days[0];
    expect(reported.snowpack.depthSource).toBe('resort');
    expect(reported.notes).toContainEqual({ code: 'NT_THIN_BASE', params: [10] });
    // a station is preferred over the analysis; a SNOWGRID-type analysis reading counts as an analysis
    const both = scoreForecast(RESORT, weather, { today: TODAY, history, snowDepth: station(60), snowpack: flatAnalysis(5) }).days[0];
    expect(both.snowpack).toMatchObject({ depthCm: 60, depthSource: 'station', thinShift: 0 });
    expect(both.notes.map((n) => n.code)).not.toContain('NT_THIN_BASE');
    const grid = scoreForecast(RESORT, weather, { today: TODAY, history, snowDepth: station(10, { analysis: true }) }).days[0];
    expect(grid.snowpack.depthSource).toBe('analysis');
    // a reading older than 3 days is not used for the depth
    const old = scoreForecast(RESORT, weather, { today: TODAY, history, snowDepth: station(10, { at: Date.UTC(2026, 0, 5, 6) }) }).days[0];
    expect(old.snowpack.depthCm).toBeNull();
  });

  it('forecast snow builds the base for the days after it', () => {
    const weather = forecastOf(3, (_, t) => (t.startsWith(TODAY) && +t.slice(11, 13) >= 18 ? { snow: 2 } : {}));
    const days = scoreForecast(RESORT, weather, { today: TODAY, snowDepth: station(20) }).days;
    expect(days.map((d) => d.snowpack.depthCm)).toEqual([20, 20 + 0.4 * 12, 20 + 0.4 * 12]);
  });

  it('never raises a score and never lowers one by more than 15 points', () => {
    const cases = [
      fixture('real-stratton-2026-12-17.json'), fixture('real-steamboat-2026-12-17.json'),
      { weather: forecastOf(7), history: historyOf(4) },
      { weather: forecastOf(7, () => ({ t: 4, feels: 2, code: 63 })), history: historyOf(4) },
      { weather: forecastOf(7, (i) => ({ snow: i % 24 < 6 ? 2 : 0 })), history: historyOf(4) },
    ];
    for (const { weather, history } of cases) {
      const today = weather.summit.hourly.time[0].slice(0, 10);
      const plain = { summit: history.summit, base: history.base };
      const before = scoreForecast(RESORT, weather, { today, history: plain });
      for (const opts of [{ snowDepth: station(0, { at: Date.parse(`${today}T06:00Z`) }) }, { snowpack: { ...flatAnalysis(0), date: today } }, { snowDepth: station(0, { at: Date.parse(`${today}T06:00Z`) }), snowpack: flatAnalysis(0, 0, 30) }]) {
        const after = scoreForecast(RESORT, weather, { today, history: plain, ...opts });
        after.days.forEach((d, i) => {
          if (d.score == null) return expect(before.days[i].score).toBeNull();
          expect(d.score).toBeLessThanOrEqual(before.days[i].score + 1e-9);
          expect(before.days[i].score - d.score).toBeLessThanOrEqual(15);
          d.hours.forEach((h, k) => h.score != null && expect(h.score).toBeLessThanOrEqual(before.days[i].hours[k].score + 1e-9));
        });
      }
    }
  });

  it('is deterministic', () => {
    const { weather, history } = fixture('real-stratton-2026-12-17.json');
    const a = scoreForecast(RESORT, weather, { today: '2026-12-17', history });
    const b = scoreForecast(RESORT, weather, { today: '2026-12-17', history });
    expect(a).toEqual(b);
  });

  it('real Stratton (18 cm measured, coverage reported very thin) gets the thin-base note; real Steamboat (powder, 109 cm) is unchanged', () => {
    const stratton = fixture('real-stratton-2026-12-17.json');
    const resort = { id: 'stratton', top: 1183, base: 607 };
    const s0 = (history) => scoreForecast(resort, stratton.weather, { today: '2026-12-17', history }).days.find((d) => d.date === '2026-12-17');
    const plain = { summit: stratton.history.summit, base: stratton.history.base };
    // 2.1.0: the thin base is a note, not a score change; Stratton had snow that day, so no age either
    expect(s0(stratton.history).score).toBeCloseTo(s0(plain).score, 9);
    expect(s0(stratton.history).notes.map((n) => n.code)).toContain('NT_THIN_BASE');
    const boat = fixture('real-steamboat-2026-12-17.json');
    const b = { id: 'steamboat', top: 3219, base: 2105 };
    const bPlain = { summit: boat.history.summit, base: boat.history.base };
    expect(scoreForecast(b, boat.weather, { today: '2026-12-17', history: boat.history }).days.map((d) => d.score))
      .toEqual(scoreForecast(b, boat.weather, { today: '2026-12-17', history: bPlain }).days.map((d) => d.score));
  });

  it('confidence is never raised by the snow data', () => {
    const weather = forecastOf(3);
    const history = historyOf(4);
    const before = scoreForecast(RESORT, weather, { today: TODAY, history });
    const after = scoreForecast(RESORT, weather, { today: TODAY, history, snowpack: flatAnalysis(5), snowDepth: station(5) });
    expect(after.days.map((d) => d.confidence)).toEqual(before.days.map((d) => d.confidence));
  });

  it('reads only a well-formed analysis', () => {
    expect(readAnalysis(null)).toBeNull();
    expect(readAnalysis({ series: 'x' })).toBeNull();
    expect(readAnalysis({ date: '2026-01-09', baseCm: 'deep', series: [{ date: 'bad' }] })).toEqual({ source: 'analysis', date: '2026-01-09', baseCm: null, summitCm: null, series: [] });
  });

  it('shows the thin-base depth in the viewer\'s units', () => {
    expect(fmtDepthCm(25, false)).toBe('25 cm');
    expect(fmtDepthCm(25, true)).toBe('10 in');
    expect(codeText({ code: 'F_OLD_SNOW', params: [8] })).toBe('No new snow in 8 days');
    expect(codeText({ code: 'F_THIN_BASE', params: [25.4] })).toMatch(/^Thin base: (25 cm|10 in)$/);
  });

  it('every new code has English text and is listed', () => {
    for (const code of ['EX_OLD_SNOW', 'EX_THIN_BASE', 'F_OLD_SNOW', 'F_THIN_BASE']) {
      expect(ALL_CODES).toContain(code);
      expect(Object.values(en)).toContain(CODE_TEXT[code]);
    }
  });

  it("reads the resort's own snow report (mtnpowder) and passes it to the engine", () => {
    // Sugarbush's report of 2026-12-16 (trimmed): Frozen Granular, 46 cm base, no new snow in 7 days
    const report = { LastUpdate: '2026-12-16T14:03:11-0500', BaseArea: { BaseCm: '46', Last24HoursCm: '0', Last48HoursCm: '0', Last72HoursCm: '0', Last7DaysCm: '0' }, SummitArea: { BaseCm: '46' } };
    const snow = snowReport(report);
    expect(snow).toEqual({ date: '2026-12-16', baseCm: 46, summitCm: 46, new24hCm: 0, new48hCm: 0, new72hCm: 0, new7dCm: 0 });
    expect(snowReport({ LastUpdate: '2026-12-16T05:00:00-0700', BaseArea: { BaseCm: '--' } })).toBeNull();
    expect(snowReport(null)).toBeNull();
    const opts = statusToScoreOpts({ ...assumedStatus('sugarbush'), snow });
    expect(opts.resortSnow).toEqual(snow);
    expect(statusToScoreOpts({ ...assumedStatus('x'), snow: { date: 'soon', baseCm: 5 } }).resortSnow).toBeUndefined();
    // a dry week reported today or yesterday makes the age at least 7 days; a base of 0 counts as not given
    const days = snowpackByDate({ weather: forecastOf(2), resortSnow: { ...snow, date: dateAfter(TODAY, -1) }, today: TODAY, dates: [TODAY, dateAfter(TODAY, 1)] });
    expect(days.get(TODAY)).toMatchObject({ age: 8, ageExact: false, depthCm: 46, depthSource: 'resort' });
    expect(snowpackByDate({ weather: forecastOf(1), resortSnow: { date: TODAY, baseCm: 0 }, today: TODAY, dates: [TODAY] }).size).toBe(0);
    // the resort saying 5 cm fell in the last 72 hours caps the age at 2 days, whatever the hours say
    const capped = snowpackByDate({ weather: forecastOf(1), resortSnow: { date: TODAY, new72hCm: 6 }, snowpack: flatAnalysis(100), today: TODAY, dates: [TODAY] });
    expect(capped.get(TODAY).age).toBe(2);
  });
});
