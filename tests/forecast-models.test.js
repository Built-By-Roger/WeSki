// Second forecast models move a day's confidence, never its score (1.10.0, issue #555; docs/FORECAST_SCORING.md,
// "Second models"). Built forecasts, not recordings: the rule is about scores agreeing, whatever the weather.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { loadForecast } from '../src/forecast/data.js';
import { forecastPoints } from '../src/forecast/catalog.js';
import { loadWeather } from '../src/weather.js';
import { scoreForecast, ALL_CODES, SCORING_VERSION } from '../src/forecast/score/index.js';
import { CODE_TEXT } from '../src/forecast/text.js';
import EN from '../src/i18n/en.js';
import { snowDepthCard } from '../src/forecast/snowdepth.js';

const RESORT = { id: 'test', top: 1116, base: 399 };
const pad = (n) => String(n).padStart(2, '0');
const calm = { t: -6, feels: -10, snow: 0, wind: 4, gust: 7, vis: 16000, code: 0 };
const dateAfter = (n) => new Date(Date.UTC(2026, 0, 10 + n)).toISOString().slice(0, 10);
const times = Array.from({ length: 7 }, (_, d) => Array.from({ length: 24 }, (_, h) => `${dateAfter(d)}T${pad(h)}:00`)).flat();

function site(at = () => ({}), observed = () => false) {
  const rows = times.map((time, i) => ({ ...calm, ...at(i, time) }));
  const col = (k) => rows.map((r) => r[k]);
  return { hourly: { time: times, temperature_2m: col('t'), apparent_temperature: col('feels'), snowfall: col('snow'), wind_speed_10m: col('wind'), wind_gusts_10m: col('gust'), visibility: col('vis'), weather_code: col('code'), observed: times.map((_, i) => observed(i)) } };
}
const history = (() => {
  const ht = Array.from({ length: 72 }, (_, i) => { const d = new Date(Date.UTC(2026, 0, 10) - (72 - i) * 3600e3).toISOString(); return `${d.slice(0, 10)}T${d.slice(11, 13)}:00`; });
  const block = { hourly: { time: ht, temperature_2m: ht.map(() => -6), apparent_temperature: ht.map(() => -10), snowfall: ht.map(() => 0), wind_speed_10m: ht.map(() => 4), wind_gusts_10m: ht.map(() => 7), visibility: ht.map(() => 16000), weather_code: ht.map(() => 0), observed: ht.map((_, i) => i >= 24) } };
  return { summit: block, base: block };
})();
const main = (extra = {}) => ({ summit: site(() => ({ wind: 5, gust: 8 })), base: site(() => ({ t: -4 })), ageHours: 1, resolutionKm: 2.5, ...extra });
// a model that matches the main forecast, and one with a gale on the summit (scores far lower)
const same = (id, independent = true) => ({ id, independent, summit: site(() => ({ wind: 5, gust: 8 })), base: site(() => ({ t: -4 })) });
const stormy = (id) => ({ id, independent: true, summit: site(() => ({ wind: 25, gust: 35, vis: 300, code: 75, snow: 3 })), base: site(() => ({ t: 3, feels: -1, code: 63, wind: 12, gust: 20 })) });
const level = (d) => [d.confidence.level, d.confidence.reason.code];

describe('second models (1.10.0)', () => {
  it('leaves the scores exactly as they were', () => {
    const plain = scoreForecast(RESORT, main(), { history });
    const withModels = scoreForecast(RESORT, main({ models: [stormy('gfs')] }), { history });
    expect(withModels.days.map((d) => d.score)).toEqual(plain.days.map((d) => d.score));
    expect(SCORING_VERSION).toBe('2.2.0');
  });

  it('lowers a day one step when a model differs by 15 points or more, and says by how much', () => {
    const out = scoreForecast(RESORT, main({ models: [stormy('gfs')] }), { history });
    const d = out.days[0];
    expect(d.agreement.n).toBe(1);
    expect(d.agreement.spread).toBeGreaterThanOrEqual(15);
    expect(level(d)).toEqual(['Medium', 'CR_MODELS_DISAGREE']);
    expect(d.confidence.reason.params).toEqual([Math.round(d.agreement.spread), 1]);
    expect(d.models).toEqual([{ id: 'gfs', score: expect.any(Number), independent: true }]);
    // window timing follows the lowered day: High needs a High day
    expect(d.windowConfidence.level).toBe('Medium');
    // day 3 was Medium for lead time and becomes Low
    expect(level(out.days[3])).toEqual(['Low', 'CR_MODELS_DISAGREE']);
  });

  it('keeps a Low day Low with its own reason, and compares no day past day 6', () => {
    const out = scoreForecast(RESORT, main({ models: [stormy('gfs')] }), { history });
    expect(level(out.days[6])).toEqual(['Low', 'CR_FAR_AHEAD']);
    expect(out.days[6].agreement).toBeDefined();
  });

  it('raises a coarse-grid Medium to High when an independent model agrees within 8 points', () => {
    const coarse = main({ resolutionKm: 9 });
    expect(level(scoreForecast(RESORT, coarse, { history }).days[0])).toEqual(['Medium', 'CR_COARSE_GRID']);
    const out = scoreForecast(RESORT, { ...coarse, models: [same('ecmwf')] }, { history });
    expect(out.days[0].agreement).toEqual({ n: 1, spread: 0 });
    expect(level(out.days[0])).toEqual(['High', 'CR_MODELS_AGREE']);
    expect(out.days[0].confidence.reason.params).toEqual([1]);
    // only the grid reason: a lead-time Medium stays
    expect(level(out.days[3])).toEqual(['Medium', 'CR_FAR_AHEAD']);
  });

  it('never raises with a model the main source already blends (the USA), and never raises other reasons', () => {
    const coarse = main({ resolutionKm: 9 });
    expect(level(scoreForecast(RESORT, { ...coarse, models: [same('gfs', false)] }, { history }).days[0])).toEqual(['Medium', 'CR_COARSE_GRID']);
    expect(level(scoreForecast(RESORT, main({ models: [same('gfs')] })).days[0])).toEqual(['Medium', 'CR_SNOW_HISTORY_LIMITED']);
  });

  it('ignores a model with no usable hours, and a weather call without models has no agreement', () => {
    const empty = { id: 'gfs', independent: true, summit: { hourly: { time: [] } }, base: { hourly: { time: [] } } };
    const out = scoreForecast(RESORT, main({ models: [empty, null] }), { history });
    expect(out.days[0].agreement).toBeUndefined();
    expect(level(out.days[0])).toEqual(['High', 'CR_HISTORY_COVERED']);
  });

  it('has English and translated text for both reasons', () => {
    for (const code of ['CR_MODELS_AGREE', 'CR_MODELS_DISAGREE']) {
      expect(ALL_CODES).toContain(code);
      expect(Object.values(EN)).toContain(CODE_TEXT[code]);
    }
  });
});

describe('measured history without wind (1.10.0)', () => {
  const ht = Array.from({ length: 60 }, (_, i) => { const d = new Date(Date.UTC(2026, 0, 10) - (60 - i) * 3600e3).toISOString(); return `${d.slice(0, 10)}T${d.slice(11, 13)}:00`; });
  const block = (observed) => ({ hourly: { time: ht, temperature_2m: ht.map(() => -6), apparent_temperature: ht.map(() => null), snowfall: ht.map(() => 0), wind_speed_10m: ht.map(() => null), wind_gusts_10m: ht.map(() => null), visibility: ht.map(() => null), weather_code: ht.map(() => null), observed: ht.map(() => observed) } });

  it('counts a measured hour from a station with no wind sensor, and still drops an unmeasured one', () => {
    const measured = scoreForecast(RESORT, main(), { history: { summit: block(true), base: block(true) } });
    expect(measured.inputs).toMatchObject({ historyHours: 60, observedHours: 60 });
    expect(level(measured.days[0])).toEqual(['High', 'CR_HISTORY_COVERED']);
    const guessed = scoreForecast(RESORT, main(), { history: { summit: block(false), base: block(false) } });
    expect(guessed.inputs).toMatchObject({ historyHours: 0, observedHours: 0 });
  });
});

// From the server's answer to the engine (bug found in #557: the app dropped `models`, so confidence on the phone never
// saw them). A /api/weather-shaped body goes through loadWeather and loadForecast into scoreForecast.
describe('second models reach the engine in the app', () => {
  const resort = { id: 'stowe', name: 'Stowe', tz: 'America/New_York', lat: 44.5376, lon: -72.8142, baseLat: 44.5107, baseLon: -72.7674, top: 1116, base: 399 };
  const now = Date.UTC(2026, 0, 10, 13);
  let mem;
  beforeEach(() => { mem = new Map(); vi.stubGlobal('localStorage', { getItem: (k) => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v), removeItem: (k) => mem.delete(k) }); });
  afterEach(() => vi.unstubAllGlobals());

  const serve = (body) => vi.stubGlobal('fetch', vi.fn(async () => new Response(JSON.stringify(body), { status: 200 })));
  const load = () => loadForecast(resort, true, loadWeather, () => Promise.resolve(null), now, () => ({ data: history }));

  it('a model in /api/weather lowers the day it disagrees on, as the engine alone does', async () => {
    serve({ source: 'nws', family: 'nws', ...main(), models: [{ ...stormy('gfs'), label: 'NOAA GFS', family: 'gfs', run: '2026-01-10T06:00Z', resolutionKm: 25 }, { id: 'broken', summit: {}, base: null }] });
    const out = await load();
    expect(out.weather.models.map((m) => m.id)).toEqual(['gfs']); // the malformed one is dropped
    const day = out.scored.days[0];
    expect(day.models).toEqual([expect.objectContaining({ id: 'gfs', independent: true })]);
    expect(day.agreement.n).toBe(1);
    expect(day.confidence.reason.code).toBe('CR_MODELS_DISAGREE');
    const engine = scoreForecast(RESORT, main({ models: [stormy('gfs')] }), { history, today: day.date });
    expect(day.confidence.level).toBe(engine.days.find((d) => d.date === day.date).confidence.level);
  });

  it('without models nothing changes, and a saved forecast keeps its models', async () => {
    serve({ source: 'nws', family: 'nws', ...main() });
    const plain = await load();
    expect(plain.weather.models).toBeUndefined();
    expect(plain.scored.days[0].agreement).toBeUndefined();
    serve({ source: 'nws', family: 'nws', ...main(), models: [stormy('gfs')] });
    await load();
    const saved = await loadWeather(forecastPoints(resort));
    expect(saved.cached).toBe(true);
    expect(saved.models.map((m) => m.id)).toEqual(['gfs']);
  });

  // #566 (SNODAS `snowpack`) and #557 (`models`) both add a field in loadWeather and loadForecast: both must get through
  it('keeps both models and the snow analysis, to the engine and the Snow depth card', async () => {
    const snowpack = { source: 'snodas', date: '2026-01-10', baseCm: 40, summitCm: 95, series: [] };
    serve({ source: 'nws', family: 'nws', ...main(), snowpack, models: [{ ...stormy('gfs'), label: 'NOAA GFS', family: 'gfs' }] });
    const out = await load();
    expect(out.weather.models.map((m) => m.id)).toEqual(['gfs']);
    expect(out.weather.snowpack).toMatchObject({ source: 'snodas', baseCm: 40, summitCm: 95 });
    const day = out.scored.days[0];
    expect(day.agreement.n).toBe(1);
    expect(day.snowpack).toMatchObject({ depthCm: 40, depthSource: 'analysis' });
    expect(snowDepthCard(null, { daysAhead: 0 }, false, out.weather.snowpack, now)).toContain('Snow depth');
    // and both stay in the saved copy the app opens with next time
    const saved = await loadWeather(forecastPoints(resort));
    expect(saved.models.map((m) => m.id)).toEqual(['gfs']);
    expect(saved.snowpack.baseCm).toBe(40);
  });

  // the map screen asks for its map's points (public/data/index.json, 5 decimals); the server answers those without models
  // or the snow analysis, which it gives only for the forecast list's points. That answer must not stand in for the
  // Forecast tab's (seen on the test site after #563: Park City's Forecast tab had neither for 20 minutes).
  it("the map screen's saved weather is not reused by the Forecast tab", async () => {
    serve({ source: 'nws', family: 'nws', ...main() });
    const map = await loadWeather({ ...resort, lat: 44.53763, lon: -72.81421, baseLat: 44.51074, baseLon: -72.76738 });
    expect(map.models).toBeUndefined();
    serve({ source: 'nws', family: 'nws', ...main(), snowpack: { source: 'snodas', date: '2026-01-10', baseCm: 40, summitCm: 95, series: [] }, models: [stormy('gfs')] });
    const tab = await loadWeather(forecastPoints(resort));
    expect(tab.cached).toBeUndefined();
    expect(tab.models.map((m) => m.id)).toEqual(['gfs']);
    expect(tab.snowpack.baseCm).toBe(40);
  });
});
