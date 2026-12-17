// Estimated snow on the ground from NOAA NOHRSC's SNODAS analysis (issue #562): the Worker's `snowpack` field, the
// app's checks and helpers, and the Snow depth card's estimate lines. Recorded file: tests/fixtures/forecast/snodas-four-resorts.json.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { snowpackFor, MAX_AGE_H } from '../worker/sources/snodas.js';
import { validSnowpack, snowpackChange, daysSinceSnow, snowpackOn } from '../src/forecast/snowpack.js';
import { snowDepthCard } from '../src/forecast/snowdepth.js';

const FILE = readFileSync(new URL('./fixtures/forecast/snodas-four-resorts.json', import.meta.url), 'utf8');
const read = async () => FILE;
const NOW = Date.UTC(2026, 11, 17, 5); // the newest day is 2026-12-16 06:00 UTC, 23 hours earlier
const today = { daysAhead: 0 };

describe('snowpack from the SNODAS file', () => {
  it('gives the newest base and summit depth and the 14 days before, oldest first', async () => {
    const sp = await snowpackFor({}, 'park-city', NOW, read);
    expect(sp).toMatchObject({ source: 'snodas', date: '2026-12-16', baseCm: 23, summitCm: 67 });
    expect(Object.keys(sp).sort()).toEqual(['baseCm', 'date', 'series', 'source', 'summitCm']);
    expect(sp.series).toHaveLength(14);
    expect(sp.series[0]).toEqual({ date: '2026-12-03', baseCm: 6, summitCm: 43 });
    expect(sp.series.at(-1)).toEqual({ date: '2026-12-16', baseCm: 23, summitCm: 67 });
  });

  it('answers nothing for a resort outside the file, a stale file, or no file', async () => {
    expect(await snowpackFor({}, 'zermatt', NOW, read)).toBeNull();
    expect(await snowpackFor({}, 'constructor', NOW, read)).toBeNull();
    expect(await snowpackFor({}, 'park-city', Date.UTC(2026, 11, 16, 6) + (MAX_AGE_H + 1) * 3600e3, read)).toBeNull();
    expect(await snowpackFor({}, 'park-city', NOW, async () => null)).toBeNull();
    expect(await snowpackFor({}, 'park-city', NOW, async () => '{bad')).toBeNull();
  });

  it('reads the test site\'s copy when the prefix says so', async () => {
    const keys = [];
    await snowpackFor({ SNOW_PREFIX: 'preview/forecast/snow' }, 'stowe', NOW, async (_e, k) => { keys.push(k); return FILE; });
    await snowpackFor({}, 'stowe', NOW, async (_e, k) => { keys.push(k); return FILE; });
    expect(keys).toEqual(['preview/forecast/snow/snodas.json.gz', 'forecast/snow/snodas.json.gz']);
  });

  it('drops values the analysis cannot have', async () => {
    const doc = JSON.parse(FILE);
    doc.resorts.alta[1][13] = 32767;
    doc.resorts.alta[0][13] = -1;
    expect(await snowpackFor({}, 'alta', NOW, async () => JSON.stringify(doc))).toBeNull();
    doc.resorts.alta[0][13] = 79;
    expect(await snowpackFor({}, 'alta', NOW, async () => JSON.stringify(doc))).toMatchObject({ baseCm: 79, summitCm: null });
  });
});

describe('snowpack helpers', () => {
  it('checks what the server sent and refuses an old one', async () => {
    const sp = await snowpackFor({}, 'park-city', NOW, read);
    expect(validSnowpack(sp, NOW)).toEqual(sp);
    expect(validSnowpack(sp, Date.UTC(2026, 11, 18, 7))).toBeNull(); // over 2 days after the 06:00 UTC snapshot
    expect(validSnowpack({ ...sp, source: 'x' }, NOW)).toBeNull();
    expect(validSnowpack({ ...sp, baseCm: null, summitCm: 'deep' }, NOW)).toBeNull();
    expect(validSnowpack(null, NOW)).toBeNull();
  });

  it('works out the 7-day change and the days since the last rise', async () => {
    const sp = validSnowpack(await snowpackFor({}, 'park-city', NOW, read), NOW);
    expect(snowpackOn(sp, '2026-12-09', 'summit')).toBe(51);
    expect(snowpackChange(sp, 'base')).toBe(23 - 11);
    expect(snowpackChange(sp, 'summit')).toBe(67 - 51);
    expect(daysSinceSnow(sp, 'summit')).toBe(0);
    const stowe = validSnowpack(await snowpackFor({}, 'stowe', NOW, read), NOW);
    expect(snowpackChange(stowe, 'base')).toBe(0);
    expect(daysSinceSnow(stowe, 'base')).toBeNull();
  });
});

describe('the Snow depth card\'s estimate', () => {
  const STATION = { cm: 71, at: Date.UTC(2026, 11, 17, 3), change24h: 0, newSnow24h: null, analysis: false, source: 'snotel', label: 'USDA NRCS SNOTEL', station: 'Thaynes Canyon', km: 2.2, alt: 2822 };

  it('sits under the measured reading, labelled as an estimate with its date, and never replaces it', async () => {
    const sp = await snowpackFor({}, 'park-city', NOW, read);
    const html = snowDepthCard(STATION, today, false, sp, NOW);
    expect(html).toContain('<b>71 cm</b>');
    expect(html).toContain('Estimated at base 23 cm / summit 67 cm');
    expect(html).toContain('Last 7 days: base +12 cm / summit +16 cm');
    expect(html).toMatch(/From a snow analysis \(NOAA NOHRSC SNODAS\) for .*16.*, not a measurement\./);
    expect(html.indexOf('Measured at Thaynes Canyon')).toBeLessThan(html.indexOf('Estimated at base'));
  });

  it('is shown alone when no station measured, and in the viewer\'s units', async () => {
    const sp = await snowpackFor({}, 'park-city', NOW, read);
    const html = snowDepthCard(null, today, true, sp, NOW);
    expect(html).toContain('Snow depth');
    expect(html).toContain('Estimated at base 9 in / summit 26 in');
    expect(html).not.toContain('Measured');
    expect(html).not.toContain('fc-depth-row');
  });

  it('shows nothing when the estimate is missing or old, or on another day', async () => {
    const sp = await snowpackFor({}, 'park-city', NOW, read);
    expect(snowDepthCard(null, today, false, null, NOW)).toBe('');
    expect(snowDepthCard(null, today, false, sp, Date.UTC(2026, 11, 19))).toBe('');
    expect(snowDepthCard(STATION, today, false, sp, Date.UTC(2026, 11, 19))).not.toContain('Estimated');
    expect(snowDepthCard(null, { daysAhead: 1 }, false, sp, NOW)).toBe('');
  });
});

describe('/api/weather carries the snowpack', () => {
  it('for a listed resort asked for its own place, read from R2; null for another place or without an id', async () => {
    const { gzipSync } = await import('node:zlib');
    const { weatherResponse } = await import('../worker/capture.js');
    const { forgetModels } = await import('../worker/sources/models.js');
    forgetModels();
    const gz = gzipSync(FILE);
    const keys = [];
    const env = { SNOW_PREFIX: 'preview/forecast/snow', MAPS: { get: async (k) => { keys.push(k); return k.endsWith('snodas.json.gz') ? { body: new Blob([gz]).stream() } : null; } } };
    const place = { lat: 40.6096, lon: -111.5521, top: 3046, base: 2050, blat: 40.6879, blon: -111.5472, tz: 'America/Denver' };
    const resolve = async (_e, id) => (id === 'park-city' ? { id, place } : null);
    const forecastFn = async () => ({ source: 'nws', summit: {}, base: {} });
    const url = (top, q) => new URL(`https://x.test/api/weather?lat=40.6096&lon=-111.5521&blat=40.6879&blon=-111.5472&top=${top}&base=2050&tz=America/Denver${q}`);
    const ask = async (u) => (await weatherResponse(u, env, { waitUntil() {} }, { forecastFn, resolve, now: NOW })).json();
    expect((await ask(url(3046, '&id=park-city'))).snowpack).toMatchObject({ source: 'snodas', date: '2026-12-16', baseCm: 23, summitCm: 67 });
    expect(keys).toContain('preview/forecast/snow/snodas.json.gz');
    expect((await ask(url(2000, '&id=park-city'))).snowpack).toBeNull();
    expect((await ask(url(3046, ''))).snowpack).toBeNull();
    forgetModels();
  });
});
