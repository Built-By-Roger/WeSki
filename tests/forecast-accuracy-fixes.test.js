// Issue #551: fixes from the Forecast accuracy check. Each test runs on recorded responses (tests/fixtures/forecast/, each
// file says in `_label` what it is and when it was recorded); where a test changes a recording to make a case, it says so.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { forecast, hourGrid, hourLabel, cachedJson } from '../worker/weather.js';
import { forgetShared } from '../worker/weather-util.js';
import { phaseAtSite } from '../worker/sources/nws.js';
import { observationRows } from '../worker/observations.js';
import { HistoryStore, toOpenMeteo } from '../worker/history.js';
import { MS_RESORTS } from '../worker/meteoswiss-points.js';
import { scoreForecast } from '../src/forecast/score/index.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/${name}.json`, import.meta.url), 'utf8'));
const HOUR = 3600e3;
const zermatt = fixture('met-locationforecast-zermatt');
const wellington = fixture('met-locationforecast-wellington');
const bergen = fixture('met-locationforecast-bergen');
const baker = fixture('nws-gridpoints-mt-baker-base');
const kmvl = fixture('nws-obs-kmvl');
const RAIN_CODES = [51, 53, 55, 56, 57, 61, 63, 65, 66, 67];

function answer(routes) {
  const seen = [];
  vi.stubGlobal('fetch', async (u) => {
    seen.push(String(u));
    const hit = routes.find(([part]) => String(u).includes(part));
    if (!hit) return new Response('{"features":[]}');
    return hit[1] instanceof Response ? hit[1] : new Response(JSON.stringify(hit[1]));
  });
  return seen;
}
const place = (lat, lon, top, base, tz) => new URL(`https://x/api/weather?lat=${lat}&lon=${lon}&top=${top}&base=${base}&tz=${tz}`);

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('MET Norway: the hours before the forecast starts are never invented (bug 1)', () => {
  const NOW = Date.parse(zermatt.capturedAt); // 18:29Z; MET's first entry is 18:00Z, local midnight is 23:00Z the day before
  const ZERMATT = place(46.02, 7.75, 3000, 1600, 'Europe/Zurich');

  it('leaves every field of those hours unknown, and today\'s total holds only the hours MET gave', async () => {
    answer([['locationforecast', zermatt]]);
    const res = await forecast(ZERMATT, NOW);
    const first = (Date.parse(zermatt.properties.timeseries[0].time) - res.hours.grid[0]) / HOUR;
    expect(first).toBe(19);
    for (const h of res.hours.summit.slice(0, first)) expect([h.t, h.feels, h.wind, h.gust, h.snow, h.rain, h.code, h.cloud]).toEqual(Array(8).fill(null));
    expect(res.hours.summit[first].t).toBe(zermatt.properties.timeseries[0].data.instant.details.air_temperature);
    const today = res.summit.daily.time[0];
    const known = res.summit.hourly.time.map((t, i) => [t, res.hours.summit[i]]).filter(([t, h]) => t.startsWith(today) && h.snow != null);
    expect(known).toHaveLength(5); // 19:00 to 23:00 local
    expect(res.summit.daily.snowfall_sum[0]).toBeCloseTo(known.reduce((n, [, h]) => n + h.snow, 0), 9);
    // before the fix the 19 earlier hours each got a sixth of the first entry's six hour amount on top
    const six = zermatt.properties.timeseries[0].data.next_6_hours.details.precipitation_amount;
    expect(six).toBeGreaterThan(0);
    expect(res.summit.current.time).toBe(res.summit.hourly.time[first]);
    expect(res.summit.daily.temperature_2m_max[0]).toBe(Math.max(...known.map(([, h]) => h.t)));
  });

  it('the engine takes those hours from the recorded history, and only those hours', async () => {
    answer([['locationforecast', zermatt]]);
    const res = await forecast(ZERMATT, NOW);
    const resort = { id: 'zermatt', top: 3000, base: 1600 };
    const weather = { summit: res.summit, base: res.base };
    const alone = scoreForecast(resort, weather);
    expect(alone.days[0].status).toBe('insufficient'); // 09:00 to 16:00 have no forecast and nothing stands in
    // a history like /api/history serves: 72 hours before midnight and today's hours up to 18:00 local, recorded forecasts
    const grid0 = res.hours.grid[0];
    const ms = Array.from({ length: 72 + 19 + 3 }, (_, k) => grid0 - 72 * HOUR + k * HOUR);
    const rows = ms.map((m) => ({ ms: m, t: -6, feels: -10, snow: m >= grid0 + 19 * HOUR ? 50 : 0.2, wind: 4, gust: 6, vis: 20000, code: 71, issued: 1, src: 'met' }));
    const hist = toOpenMeteo(rows, 'Europe/Zurich');
    const scored = scoreForecast(resort, weather, { history: { summit: hist, base: hist } });
    const day0 = scored.days[0];
    expect(day0.status).toBe('ok');
    const ski = day0.hours.filter((h) => h.ski);
    expect(ski.every((h) => h.score != null)).toBe(true);
    // history hours from the forecast's first hour on (50 cm each here) are ignored: the forecast's own hours are used
    const site = (h) => h.base ?? h.upper;
    const at19 = site(day0.hours.find((h) => h.hour === 19));
    const forecastOnly = site(alone.days[0].hours.find((h) => h.hour === 19));
    expect(at19.components.visibility).toBeCloseTo(forecastOnly.components.visibility, 9);
    expect(scored.inputs.historyHours).toBe(72);
  });
});

describe('MET Norway rain intensity comes from the real rain amount (bug 3)', () => {
  const hoursWith = (res, ts) => ts.map((x) => [x, (Date.parse(x.time) - res.hours.grid[0]) / HOUR]).filter(([x, i]) => i >= 0 && i < res.hours.grid.length && x.data.next_1_hours);

  it('Wellington: moderate rain is code 63, light rain 61, and a 0.1 mm trace is no rain', async () => {
    answer([['locationforecast', wellington]]);
    const res = await forecast(place(-41.1, 175.3, 700, 700, 'Pacific/Auckland'), Date.parse(wellington.capturedAt));
    const seen = new Set();
    for (const [x, i] of hoursWith(res, wellington.properties.timeseries)) {
      const sym = x.data.next_1_hours.summary.symbol_code, mm = x.data.next_1_hours.details.precipitation_amount;
      if (!/rain/.test(sym) || x.data.instant.details.air_temperature <= 0) continue;
      const code = res.hours.summit[i].code;
      expect(res.hours.summit[i].rain).toBe(mm);
      if (mm >= 2.5) expect(code).toBe(63);
      else if (mm > 0.1) expect(code).toBe(61);
      else expect(RAIN_CODES).not.toContain(code);
      seen.add(code);
    }
    expect(seen.has(63)).toBe(true); // 2.8 mm in an hour on 2026-12-18 was "light rain" before the fix
    expect(seen.has(61)).toBe(true);
  });

  it('Bergen made freezing (test-made: temperatures set to -2 °C, rain amounts to 0): a trace is never freezing rain', async () => {
    const frozen = structuredClone(bergen);
    for (const x of frozen.properties.timeseries) {
      x.data.instant.details.air_temperature = -2;
      for (const k of ['next_1_hours', 'next_6_hours', 'next_12_hours']) if (x.data[k]?.details) x.data[k].details.precipitation_amount = 0;
    }
    answer([['locationforecast', frozen]]);
    const res = await forecast(place(60.39, 5.32, 300, 300, 'Europe/Oslo'), Date.parse(bergen.capturedAt));
    const rainy = hoursWith(res, frozen.properties.timeseries).filter(([x]) => /rain/.test(x.data.next_1_hours.summary.symbol_code));
    expect(rainy.length).toBeGreaterThan(10);
    for (const [, i] of rainy) expect([66, 67, 61, 63, 65]).not.toContain(res.hours.summit[i].code);
  });
});

describe('US (NWS): rain or snow decided at the real height (bug 4)', () => {
  const NOW = Date.parse(baker.capturedAt);
  const BAKER = place(48.8614, -121.6544, 1555, 1107, 'America/Los_Angeles');
  const snowLevelAt = (ms) => {
    const v = baker.grid.properties.snowLevel.values.find((x) => {
      const [s, d] = x.validTime.split('/');
      const h = +(/(\d+)H/.exec(d)?.[1] ?? 0) + 24 * +(/(\d+)D/.exec(d)?.[1] ?? 0);
      return Date.parse(s) <= ms && ms < Date.parse(s) + h * HOUR;
    });
    return v?.value ?? null;
  };

  it('Mt. Baker base (1,107 m, grid cell 856 m): snow above the office\'s snow level, rain below it', async () => {
    answer([['api.weather.gov/points', baker.point], ['gridpoints', baker.grid], ['locationforecast', zermatt]]);
    const res = await forecast(BAKER, NOW);
    const at = (iso) => (Date.parse(iso) - res.hours.grid[0]) / HOUR;
    // 2026-12-17T18Z to 24Z: the cell had 3.81 mm of rain and no snow; the snow level (1,104 m) is just below the base
    const i = at('2026-12-17T20:00:00Z');
    expect(snowLevelAt(Date.parse('2026-12-17T20:00:00Z'))).toBeLessThanOrEqual(1107);
    expect(res.hours.base[i].snow).toBeCloseTo(3.81 / 6, 6);
    expect(res.hours.base[i].rain).toBe(0);
    // 2026-12-18T00Z to 06Z: the snow level (1,144 m) is above the base: it stays rain there, and snow at the summit
    const j = at('2026-12-18T02:00:00Z');
    expect(snowLevelAt(Date.parse('2026-12-18T02:00:00Z'))).toBeGreaterThan(1107);
    expect(res.hours.base[j]).toMatchObject({ snow: 0 });
    expect(res.hours.base[j].rain).toBeCloseTo(13.462 / 6, 6);
    expect(res.hours.summit[j].snow).toBeCloseTo(13.462 / 6, 6);
    expect(res.hours.summit[j].rain).toBe(0);
    expect([71, 73, 75]).toContain(res.hours.summit[j].code);
  });

  it('without a snow level, uses the temperature corrected to the site', () => {
    const rainCell = { snow: 0, rain: 1.2 }, snowCell = { snow: 1.5, rain: 0 };
    expect(phaseAtSite(rainCell, 1.2, -1, 1116, null)).toEqual({ snow: 1.2, rain: 0 });
    expect(phaseAtSite(rainCell, 1.2, 1, 1116, null)).toBe(rainCell); // between 0 and 2 °C the cell's type is kept
    expect(phaseAtSite(snowCell, 1.4, 3, 399, null)).toEqual({ snow: 0, rain: 1.4 });
    expect(phaseAtSite(snowCell, 1.4, -4, 399, null)).toBe(snowCell);
    expect(phaseAtSite(rainCell, 1.2, -1, 1116, null, { freezing: true })).toBe(rainCell); // forecasters' freezing rain stays
    expect(phaseAtSite({ snow: 0, rain: 0 }, 0, -5, 1116, null)).toEqual({ snow: 0, rain: 0 });
  });
});

describe('MeteoSwiss points use current catalog ids (bug 5)', () => {
  it('every key is a current id, never an old alias, and the mapped Swiss mountains have their ranges', () => {
    const catalog = fixtureCatalog();
    const F = catalog.fields, at = (k) => F.indexOf(k);
    const current = new Set(catalog.rows.map((r) => r[at('id')]));
    for (const id of Object.keys(MS_RESORTS)) {
      expect(current.has(id), id).toBe(true);
      expect(Object.hasOwn(catalog.idAliases, id), id).toBe(false);
    }
    const swiss = catalog.rows.filter((r) => r[at('cc')] === 'CH' && Number.isFinite(r[at('top')]) && Number.isFinite(r[at('base')]));
    expect(swiss.filter((r) => !MS_RESORTS[r[at('id')]]).length).toBeLessThanOrEqual(3); // no MeteoSwiss point near enough
    const index = JSON.parse(readFileSync(new URL('../public/data/index.json', import.meta.url), 'utf8'));
    const mappedSwiss = index.filter((m) => swiss.some((r) => r[at('id')] === m.id));
    expect(mappedSwiss.filter((m) => MS_RESORTS[m.id]).length).toBeGreaterThanOrEqual(mappedSwiss.length - 1);
  });
});
function fixtureCatalog() {
  return JSON.parse(readFileSync(new URL('../public/forecast/catalog-index.json', import.meta.url), 'utf8'));
}

describe('station hours without a precipitation total (bug 6)', () => {
  class MemoryStorage {
    constructor() { this.map = new Map(); }
    async get(k) { return this.map.get(k); }
    async put(e) { for (const [k, v] of Object.entries(e)) this.map.set(k, structuredClone(v)); }
    async delete(keys) { for (const k of keys) this.map.delete(k); }
    async list() { return new Map(); }
  }

  it('KMVL: snowfall stays unknown, the hours are not snow history, and the engine still says history is limited', async () => {
    const rows = observationRows(kmvl.features, 'KMVL');
    expect(rows.length).toBeGreaterThan(24);
    expect(rows.every((r) => r.snow === null)).toBe(true); // this station reported no total at all
    const now = rows.at(-1).ms + 2 * HOUR;
    const store = new HistoryStore(new MemoryStorage());
    const place = { lat: 44.5, lon: -72.78, blat: 44.5, blon: -72.78, top: 1116, base: 399, tz: 'America/New_York' };
    const grid = hourGrid('America/New_York', now);
    const times = grid.map((ms) => hourLabel(ms, 'America/New_York'));
    const block = { hourly: { time: times, temperature_2m: times.map(() => -4), apparent_temperature: times.map(() => -8), snowfall: times.map(() => 0), wind_speed_10m: times.map(() => 3), wind_gusts_10m: times.map(() => 5), visibility: times.map(() => 20000), weather_code: times.map(() => 0) } };
    await store.record({ id: 'stowe', place, source: 'nws', model: 'nws_ndfd', issuedAt: now - HOUR, fetchedAt: now, ms0: grid[0], forecast: { summit: [], base: [] }, observed: { summit: rows, base: rows }, weather: { summit: block, base: block, resolutionKm: 2.5 } }, now);
    const h = await store.history(now);
    expect(h.base.hourly.snowfall.every((x) => x === null)).toBe(true);
    expect(h.coverage.base).toEqual({ hours: 0, observedHours: 0 });
    const scored = scoreForecast({ id: 'stowe', top: 1116, base: 399 }, { summit: block, base: block }, { history: { summit: h.summit, base: h.base } });
    expect(scored.inputs.historyHours).toBe(0); // before the fix these hours counted as 0 cm of snow history
    expect(scored.days[1].flags).toContain('snow_history_limited');
  });
});

describe('the smaller ones (bug 7)', () => {
  it('station temperatures are corrected to the site\'s height', () => {
    const plain = observationRows(kmvl.features, 'KMVL');
    const lower = observationRows(kmvl.features, 'KMVL', 200); // the station 200 m above the site: the site is 1.3 °C warmer
    expect(lower[0].t).toBeCloseTo(plain[0].t + 1.3, 6);
    expect(lower[0].feels).toBeGreaterThan(plain[0].feels);
  });

  it('the US service\'s 404 outside the USA is kept for a day, so a Canadian mountain asks only once', async () => {
    const cache = new Map();
    forgetShared();
    vi.stubGlobal('caches', { default: { match: async (r) => cache.get(r.url)?.clone(), put: async (r, res) => { cache.set(r.url, res); } } });
    const seen = answer([['api.weather.gov/points', new Response('{}', { status: 404 })], ['locationforecast', zermatt]]);
    const tremblant = place(46.21, -74.58, 875, 265, 'America/Toronto');
    const first = await forecast(tremblant, Date.parse(zermatt.capturedAt));
    expect(first.source).toBe('met');
    const asked = seen.filter((u) => u.includes('api.weather.gov/points')).length;
    expect(asked).toBe(1); // summit and base are the same point here, and one Worker asks one address once (#557)
    await forecast(tremblant, Date.parse(zermatt.capturedAt));
    expect(seen.filter((u) => u.includes('api.weather.gov/points')).length).toBe(asked);
    await expect(cachedJson('https://api.weather.gov/points/46.2100,-74.5800', 86400, {}, { notFoundTtl: 86400 })).rejects.toThrow('404');
  });

  it('half-hour time zones are labelled with their real minutes', () => {
    const ms = Date.UTC(2026, 11, 17, 3, 0);
    expect(hourLabel(ms, 'Asia/Kolkata')).toBe('2026-12-17T08:30');
    expect(hourLabel(ms + 40 * 60e3, 'Asia/Kolkata')).toBe('2026-12-17T08:30'); // the hour that holds the time
    expect(hourLabel(ms, 'Asia/Tehran')).toBe('2026-12-17T06:30');
    expect(hourLabel(ms, 'America/St_Johns')).toBe('2026-12-16T23:30');
    expect(hourLabel(ms, 'Europe/Zurich')).toBe('2026-12-17T04:00');
    expect(hourLabel(ms + 40 * 60e3, 'Europe/Zurich')).toBe('2026-12-17T04:00');
    expect(hourGrid('Asia/Kolkata', ms).map((x) => hourLabel(x, 'Asia/Kolkata').slice(14)).every((m) => m === '30')).toBe(true);
  });
});
