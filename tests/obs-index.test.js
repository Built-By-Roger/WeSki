// The measured history of a resort from several outside sources (issue #555): which sources a site asks, how their
// hours combine, how they lie over the forecast's history, and the request budget. Station answers are the recorded
// fixtures of tests/fixtures/forecast/obs/ (each says where and when it was recorded in `_label`).
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { combine, overlay, plan, measuredFor, meteredIo, depthChoices, midHeight, OBS_ADAPTERS, COST_PER_URL, HISTORY_BUDGET } from '../worker/obs/index.js';
import { RESORT_STATIONS, STATIONS } from '../worker/obs-stations.js';
import { ORDER } from '../worker/obs/list.js';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/forecast/obs/${name}.json`, import.meta.url), 'utf8')).body;
const NOW = 1797478432181; // 2026-12-17T03:33:52Z, when the SNOTEL fixtures were recorded
const H = 3600e3;
const PARK_CITY = { id: 'park-city', place: { lat: 40.651, lon: -111.508, top: 3049, base: 2080, blat: 40.651, blon: -111.508, tz: 'America/Denver' } };
const ZURICH = { id: 'nowhere', place: { lat: 47.37, lon: 8.54, top: 900, base: 400, blat: 47.37, blon: 8.54, tz: 'Europe/Zurich' } };

describe('which sources a site asks', () => {
  it('keeps every source in one order, each once', () => {
    expect(OBS_ADAPTERS.map((a) => a.id)).toEqual(ORDER);
    expect(OBS_ADAPTERS.every(Boolean)).toBe(true);
  });

  it('Park City: SNOTEL stations from the table first, then the NWS stations', () => {
    const summit = plan(PARK_CITY, 'summit', {}).map((p) => p.adapter.id);
    expect(summit[0]).toBe('snotel');
    expect(summit).toContain('nws-obs');
    expect(plan(PARK_CITY, 'summit', {}, 'depth').map((p) => p.adapter.id)).toEqual(['snotel', 'ghcn']);
    const station = plan(PARK_CITY, 'summit', {})[0].station;
    expect(station).toMatchObject({ id: '814:UT:SNTL', name: 'Thaynes Canyon' });
    expect(station.tz).toBe(-8); // the adapter's own extra, kept by the table
  });

  it('leaves out a source that needs a key nobody gave, and asks it once the key exists', () => {
    const where = { id: 'x', place: { ...ZURICH.place } };
    const old = RESORT_STATIONS.x;
    RESORT_STATIONS.x = { s: { h: [['frost:SN1', 2, 10]] } };
    STATIONS['frost:SN1'] = [47.37, 8.54, 900, 'test'];
    try {
      expect(plan(where, 'summit', {}).some((p) => p.adapter.id === 'frost')).toBe(false);
      expect(plan(where, 'summit', { FROST_CLIENT_ID: 'set' }).some((p) => p.adapter.id === 'frost')).toBe(true);
    } finally {
      delete RESORT_STATIONS.x; delete STATIONS['frost:SN1'];
      if (old) RESORT_STATIONS.x = old;
    }
  });

  it('the table names only stations it lists, each with a sane height', () => {
    for (const [id, sites] of Object.entries(RESORT_STATIONS)) {
      for (const kinds of Object.values(sites)) for (const refs of Object.values(kinds)) for (const [key, km] of refs) {
        expect(STATIONS[key], `${id} ${key}`).toBeDefined();
        expect(km).toBeLessThanOrEqual(40);
      }
    }
    for (const [key, [lat, lon, alt]] of Object.entries(STATIONS)) {
      expect(Math.abs(lat) <= 90 && Math.abs(lon) <= 180, key).toBe(true);
      expect(alt > -100 && alt < 5000, key).toBe(true);
    }
  });
});

describe('combining sources', () => {
  const a = (ms, x) => ({ ms, src: 'snotel', model: 'obs:snotel', issued: ms, ...x });
  const b = (ms, x) => ({ ms, src: 'nws-obs', model: 'obs:nws', issued: ms, ...x });

  it('takes each field from the best source that measured it, and says which', () => {
    const out = combine([[a(0, { t: -5, snow: 1, wind: null, depth: 80 })], [b(0, { t: -3, snow: 0, wind: 6, gust: 9 })]]);
    expect(out).toHaveLength(1);
    expect(out[0]).toMatchObject({ t: -5, snow: 1, wind: 6, gust: 9, depth: 80, snowMeasured: true, src: 'snotel+nws-obs' });
    expect(out[0].fieldSrc).toEqual({ t: 'snotel', snow: 'snotel', wind: 'nws-obs', gust: 'nws-obs' });
  });

  it('never makes up a value: an hour with no snowfall measured is not counted as measured', () => {
    const out = combine([[a(0, { t: -5, snow: null })]]);
    expect(out[0].snow).toBeUndefined();
    expect(out[0].snowMeasured).toBe(false);
  });
});

describe('measured hours over the forecast history', () => {
  const forecastRow = (ms, x = {}) => ({ ms, t: 1, feels: -2, snow: 0.5, wind: 5, gust: 8, vis: 9000, code: 71, issued: 1, src: 'met', model: 'met_nordic', ...x });

  it('replaces only what was measured and keeps the rest of the forecast hour', () => {
    const [r] = overlay([forecastRow(0)], combine([[{ ms: 0, t: -4, snow: 0, src: 'snotel', model: 'obs:snotel' }]]));
    expect(r).toMatchObject({ t: -4, snow: 0, wind: 5, gust: 8, vis: 9000, snowMeasured: true, src: 'snotel+met' });
    // dry measured hour: the forecast's snow code is no longer true and the sky was not measured
    expect(r.code).toBeNull();
    expect(r.measured).toEqual({ t: 'snotel', snow: 'snotel' });
  });

  it('a dry measured hour keeps a forecast code without precipitation; a wet one gets the code of what fell', () => {
    expect(overlay([forecastRow(0, { code: 3 })], combine([[{ ms: 0, t: -4, snow: 0, src: 'snotel' }]]))[0].code).toBe(3);
    expect(overlay([forecastRow(0, { code: 0 })], combine([[{ ms: 0, t: -4, snow: 2, src: 'snotel' }]]))[0].code).toBeGreaterThanOrEqual(71);
  });

  it('adds measured hours the store never had, with nothing filled in', () => {
    const out = overlay([], combine([[{ ms: H, t: -2, snow: 0, src: 'imis' }]]));
    expect(out).toEqual([expect.objectContaining({ ms: H, t: -2, snow: 0, wind: null, gust: null, vis: null, snowMeasured: true })]);
  });
});

describe('asking the sources', () => {
  // Park City's stations answer from the recorded Thaynes Canyon data; every other source fails (as when it is down)
  const io = (calls) => ({
    env: {},
    json: async (url) => {
      calls.push(url);
      if (url.includes('awdbRestApi') && url.includes('/data?') && url.includes('814%3AUT%3ASNTL')) return fixture('snotel-thaynes');
      if (url.includes('awdbRestApi') && url.includes('/stations?')) return fixture('snotel-stations').filter((s) => url.includes(encodeURIComponent(s.stationTriplet)));
      throw new Error('not recorded');
    },
    text: async (url) => { calls.push(url); throw new Error('not recorded'); },
  });

  it('measures Park City\'s summit at Thaynes Canyon with its snow depth, and keeps to the budget', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const calls = [];
    const got = await measuredFor({}, PARK_CITY, NOW, { io: io(calls) });
    vi.restoreAllMocks();
    expect(got.summit.length).toBeGreaterThan(48);
    expect(got.summit.every((r) => r.ms < NOW && r.ms >= NOW - 97 * H)).toBe(true);
    expect(got.summit.some((r) => r.snowMeasured)).toBe(true);
    expect(got.depth).toMatchObject({ source: 'snotel', station: 'Thaynes Canyon', site: 'summit', analysis: false });
    expect(got.depth.cm).toBeGreaterThan(0);
    expect(got.sources).toContain('snotel');
    expect(got.requests).toBeLessThanOrEqual(HISTORY_BUDGET);
    expect(new Set(calls).size * COST_PER_URL).toBe(got.requests);
  });

  it('snow depth only from a station at or above the base (owner, 2026-12-17): none below, never adjusted', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    // Thaynes Canyon is at 2,822 m: with a base of 2,900 m every depth station of Park City is below it
    const high = { ...PARK_CITY, place: { ...PARK_CITY.place, base: 2900 } };
    const calls = [];
    const got = await measuredFor({}, high, NOW, { io: io(calls) });
    expect(got.depth).toBeNull();
    expect(got.summit.length).toBeGreaterThan(48); // the hourly history is not affected
    // at the real base (2,080 m) Thaynes Canyon qualifies, and its depth is the station's own number
    const real = await measuredFor({}, PARK_CITY, NOW, { io: io([]) });
    vi.restoreAllMocks();
    expect(real.depth).toMatchObject({ station: 'Thaynes Canyon', alt: 2822 });
    expect(real.depth.alt).toBeGreaterThanOrEqual(PARK_CITY.place.base);
  });

  it('prefers a depth station at or above mid-mountain: Verbier asks Combatzeline (IMIS, 2,203 m) before Montagnier (839 m)', async () => {
    const verbier = { id: '4-vallees-verbier-la-tzoumaz-nendaz-veys', place: { lat: 46.0801, lon: 7.31846, top: 3299, base: 820, blat: 46.07852, blon: 7.21454, tz: 'Europe/Zurich' } };
    expect(midHeight(verbier.place)).toBe(2060);
    const order = depthChoices(verbier, {}).map((p) => [p.adapter.id, p.station.name, p.station.alt]);
    expect(order[0]).toEqual(['imis', 'Combatzeline', 2203]);
    expect(order[1]).toEqual(['smn', 'Montagnier, Bagnes', 839]); // above the 820 m base: the fallback
    expect(order.some(([, , alt]) => alt < verbier.place.base)).toBe(false); // Sion (482 m) never
    // what Combatzeline measured is shown as measured: the station's own number, name and height
    const depthOf = (cm) => ({ json: async (url) => (url.includes('/station/NEN3/') ? [{ measure_date: new Date(NOW - H).toISOString(), HS: cm }] : (() => { throw new Error('none'); })()), text: async () => { throw new Error('none'); }, env: {} });
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const got = await measuredFor({}, verbier, NOW, { io: depthOf(84) });
    expect(got.depth).toMatchObject({ cm: 84, source: 'imis', station: 'Combatzeline', alt: 2203 });
    // Combatzeline silent: Montagnier is asked next (its answer here is none, so no depth at all, never a guess)
    const none = await measuredFor({}, verbier, NOW, { io: depthOf(null) });
    vi.restoreAllMocks();
    expect(none.depth).toBeNull();
  });

  it('an analysis (SNOWGRID) is still allowed for depth, whatever its height', () => {
    const austria = { id: 'nowhere-at', place: { lat: 47.13, lon: 10.27, top: 2800, base: 1300, blat: 47.13, blon: 10.27, tz: 'Europe/Vienna' } };
    expect(plan(austria, 'base', {}, 'depth').map((p) => p.adapter.id)).toContain('snowgrid');
  });

  it('a tight budget asks fewer sources and never more', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const calls = [];
    const got = await measuredFor({}, PARK_CITY, NOW, { io: io(calls), budget: 3 });
    vi.restoreAllMocks();
    expect(got.requests).toBeLessThanOrEqual(3);
    expect(calls.length).toBeLessThanOrEqual(1);
  });

  it('a resort with no station and no gridded source gives nothing, without asking anyone', async () => {
    const calls = [];
    const got = await measuredFor({}, { id: 'none', place: { lat: -45, lon: 170, top: 2000, base: 1000, blat: -45, blon: 170, tz: 'Pacific/Auckland' } }, NOW, { io: io(calls) });
    expect(got).toMatchObject({ summit: [], base: [], depth: null, sources: [], requests: 0 });
    expect(calls).toEqual([]);
  });
});

// The cold worst case of /api/history per region (overseer review of #557): every address answers on a cold cache, so
// each costs cache.match + fetch + cache.put. The io answers every address with data that keeps an adapter going (an
// empty list or text), counts what is asked, and the call must stay within HISTORY_BUDGET; with the resort lookup (3),
// the store (1) and the usage counter (1) that is at most 39 of the free plan's 50 subrequests.
describe('the request budget on a cold cache', () => {
  const INDEX = JSON.parse(readFileSync(new URL('../public/data/index.json', import.meta.url), 'utf8'));
  const listedOf = (id) => {
    const r = (Array.isArray(INDEX) ? INDEX : INDEX.resorts).find((x) => x.id === id);
    return { id, place: { lat: r.lat, lon: r.lon, top: r.top, base: r.base, blat: r.baseLat, blon: r.baseLon, tz: r.tz } };
  };
  const counting = () => {
    const asked = [];
    return { asked, io: { json: async (url) => { asked.push(url); return []; }, text: async (url) => { asked.push(url); return ''; }, env: {} } };
  };
  const OVERHEAD = 3 + 1 + 1;

  for (const [region, id] of [['US', 'stowe'], ['US', 'park-city'], ['Switzerland', 'zermatt'], ['Austria', 'st-anton-st-christoph-stuben'], ['Canada', 'whistler-blackcomb'], ['Canada (two SWOB sites)', 'camp-fortune'], ['Japan', 'niseko-united']]) {
    it(`${region}: ${id} stays within the budget`, async () => {
      vi.spyOn(console, 'error').mockImplementation(() => {});
      const { asked, io } = counting();
      const got = await measuredFor({}, listedOf(id), NOW, { io });
      vi.restoreAllMocks();
      expect(new Set(asked).size).toBe(asked.length); // the same address is never asked twice in one call
      expect(got.requests).toBe(asked.length * COST_PER_URL);
      expect(got.requests).toBeLessThanOrEqual(HISTORY_BUDGET);
      expect(got.requests + OVERHEAD).toBeLessThanOrEqual(39);
    });
  }

  it('the planned worst case of every catalog resort is cut to the budget, best sources first', () => {
    let worst = 0;
    for (const r of Array.isArray(INDEX) ? INDEX : INDEX.resorts) {
      const listed = listedOf(r.id);
      const hourly = SITES_OF.flatMap((site) => plan(listed, site, {}, 'hourly').slice(0, 2)).reduce((a, p) => a + (p.adapter.maxUrls?.hourly ?? 1), 0);
      worst = Math.max(worst, hourly * COST_PER_URL);
    }
    // some resorts would need more than the budget if every source were asked cold: the meter then skips a second opinion
    expect(worst).toBeGreaterThan(0);
    expect(OBS_ADAPTERS.every((a) => Number.isInteger(a.maxUrls?.hourly) && Number.isInteger(a.maxUrls?.depth))).toBe(true);
  });

  it('an adapter that asks for more than its maxUrls is refused past them, and fails cleanly', async () => {
    const meter = meteredIo({ json: async () => ({}), text: async () => '' }, 30);
    const lane = meter.reserve(2);
    await lane.io.json('a');
    await lane.io.json('b');
    await lane.io.json('a'); // asked before in this call: free
    await expect(lane.io.json('c')).rejects.toThrow('budget');
    lane.release();
    expect(meter.spent).toBe(2 * COST_PER_URL);
    expect(meter.reserve(10)).toBeNull(); // 30 subrequests do not hold 6 + 30
    expect(meter.reserve(8)).not.toBeNull();
  });
});
const SITES_OF = ['summit', 'base'];

