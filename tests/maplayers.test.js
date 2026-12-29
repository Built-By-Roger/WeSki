import { describe, it, expect } from 'vitest';
import { LAYERS, SCALES, layerOpen, layerDays, hoursOf, tempAt, precipAt, dayPrecipAt, windAt, freezingAt, colourAt, rampFor, scaleAt, sunAt, zonedMs, shadowMap, heightGrid, siteAt, hourPrecipAt } from '../src/maplayers.js';

const TOP = 2500, BOT = 1000;
const site = (o) => ({ current: { time: '2027-01-10T10:00' }, hourly: { time: Array.from({ length: 48 }, (_, i) => `2027-01-${i < 24 ? 10 : 11}T${String(i % 24).padStart(2, '0')}:00`), ...Object.fromEntries(Object.entries(o).map(([k, v]) => [k, Array.from({ length: 48 }, (_, i) => (typeof v === 'function' ? v(i) : v))])) } });
const summit = site({ temperature_2m: -8, snowfall: 1, rain: 0, wind_speed_10m: 20, freezing_level_height: 1450 });
const base = site({ temperature_2m: 3, snowfall: 0, rain: 1, wind_speed_10m: 5, freezing_level_height: 1450 });
const O = { summit, base, top: TOP, bot: BOT, date: '2027-01-11', hour: 30 };

describe('map layers', () => {
  it('today is free for the weather; later days, steepness and sun need a pass', () => {
    for (const l of LAYERS) {
      expect(layerOpen(l.id, 0, false)).toBe(!['steep', 'sun'].includes(l.id));
      expect(layerOpen(l.id, 1, false)).toBe(false);
      expect(layerOpen(l.id, 1, true)).toBe(true);
    }
  });
  it('today starts at the current hour, another day is whole', () => {
    expect(layerDays(summit)).toEqual(['2027-01-10', '2027-01-11']);
    expect(hoursOf(summit, '2027-01-10')).toHaveLength(14);
    expect(hoursOf(summit, '2027-01-11')).toHaveLength(24);
  });
  it('keeps the forecast at the summit and the base exactly, for snow, rain, wind and temperature', () => {
    expect(dayPrecipAt(TOP, summit, base, O.date, TOP, BOT)).toEqual({ snow: 24, rain: 0 });
    expect(dayPrecipAt(BOT, summit, base, O.date, TOP, BOT)).toEqual({ snow: 0, rain: 24 });
    expect([windAt(TOP, summit, base, 30, TOP, BOT), windAt(BOT, summit, base, 30, TOP, BOT)]).toEqual([20, 5]);
    expect([tempAt(TOP, -8, 3, TOP, BOT), tempAt(BOT, -8, 3, TOP, BOT)]).toEqual([-8, 3]);
    expect(freezingAt(summit, base, 30)).toBe(1450);
  });
  it('turns rain into snow round 1 degree, never back again further up', () => {
    const f = (z) => { const p = precipAt(z, { t: -8, snow: 1, rain: 0 }, { t: 3, snow: 0, rain: 1 }, TOP, BOT); return p.snow / (p.snow + p.rain); };
    expect(f(1100)).toBeLessThan(0.1); expect(f(1273)).toBeCloseTo(0.5, 1); expect(f(1450)).toBeGreaterThan(0.9);
    let last = -1; for (let z = 800; z < 2700; z += 25) { expect(f(z)).toBeGreaterThanOrEqual(last - 1e-9); last = f(z); }
  });
  it('an unknown hour makes the day unknown, never zero', () => {
    const gap = site({ temperature_2m: -8, snowfall: (i) => (i === 40 ? null : 1), rain: 0 });
    expect(dayPrecipAt(TOP, gap, base, O.date, TOP, BOT)).toBe(null);
    expect(rampFor('snow', { ...O, summit: gap }, 500, 3000)).toBe(null);
    const old = site({ temperature_2m: -8, snowfall: 1 });   // a forecast saved before rain was sent
    expect(rampFor('rain', { ...O, summit: old }, 500, 3000)).toBe(null);
    expect(colourAt('temp', 1500, { ...O, hour: undefined })).toBe(null);
  });
  it('every weather layer fills a strip; the freezing layer changes colour at the level', () => {
    for (const id of ['snow', 'rain', 'freeze', 'temp', 'wind']) expect(rampFor(id, O, 500, 3000)).toHaveLength(1024);
    expect(colourAt('freeze', 1449, O)).not.toEqual(colourAt('freeze', 1451, O));
  });
  it('between two forecast hours it fills in evenly, and never past an unknown hour', () => {
    const w = site({ temperature_2m: (i) => (i === 40 ? null : i), wind_speed_10m: (i) => 2 * i, snowfall: 1, rain: 0 });
    expect(siteAt(w, 30).hourly.temperature_2m).toEqual([30]);
    expect(siteAt(w, 30.25).hourly).toMatchObject({ temperature_2m: [30.25], wind_speed_10m: [60.5], snowfall: [1] });
    expect(siteAt(w, 39).hourly.temperature_2m).toEqual([39]);
    expect(siteAt(w, 39.5).hourly.temperature_2m).toEqual([null]);
    expect(siteAt(w, 47.5).hourly.temperature_2m).toEqual([null]);   // past the end of the forecast
  });
  it('snow adds up to the chosen time; an unknown hour later in the day does not matter yet', () => {
    const first = hoursOf(summit, O.date)[0], upTo = (x, s = summit) => dayPrecipAt(TOP, s, base, O.date, TOP, BOT, x);
    expect(upTo(first)).toEqual({ snow: 0, rain: 0 });
    expect(upTo(first + 2.5)).toEqual({ snow: 2.5, rain: 0 });
    expect(upTo(first + 24)).toEqual({ snow: 24, rain: 0 });
    const gap = site({ temperature_2m: -8, snowfall: (i) => (i === 40 ? null : 1), rain: 0 });
    expect(upTo(40, gap)).toEqual({ snow: 40 - first, rain: 0 }); expect(upTo(40.5, gap)).toBe(null);
  });
  it('snow or rain goes by the hour, dry when hardly anything falls', () => {
    expect(hourPrecipAt(TOP, summit, base, 30, TOP, BOT)).toEqual({ snow: 1, rain: 0 });
    const little = site({ temperature_2m: -8, snowfall: 0.02, rain: 0 });
    expect(colourAt('rain', TOP, { ...O, summit: little, base: little })).not.toEqual(colourAt('rain', TOP, O));
  });
  it('scales run upward and hold their ends', () => {
    for (const s of Object.values(SCALES)) { for (let i = 1; i < s.length; i++) expect(s[i][0]).toBeGreaterThan(s[i - 1][0]); expect(scaleAt(s, 1e6)).toEqual(s.at(-1).slice(1)); expect(scaleAt(s, -1e6)).toEqual(s[0].slice(1)); }
    expect(scaleAt(SCALES.steep, 15)[3]).toBe(0);
  });
  it('knows where the sun is', () => {
    const deg = (r) => (r * 180) / Math.PI;
    // Greenwich, equinox noon: height 90 - 51.48 degrees, due south. Midsummer noon: 23.44 higher.
    const e = sunAt(Date.UTC(2026, 2, 20, 12, 7), 51.48, 0), m = sunAt(Date.UTC(2026, 5, 21, 12, 2), 51.48, 0);
    expect(deg(e.alt)).toBeCloseTo(38.5, 0); expect(deg(e.az)).toBeCloseTo(180, -0.5); expect(deg(m.alt)).toBeCloseTo(61.96, 0);
    const am = sunAt(Date.UTC(2026, 11, 29, 8), 46, 7.7), pm = sunAt(Date.UTC(2026, 11, 29, 14), 46, 7.7);
    expect(deg(am.az)).toBeLessThan(180); expect(deg(pm.az)).toBeGreaterThan(180);
    expect(sunAt(Date.UTC(2026, 11, 29, 0), 46, 7.7).alt).toBeLessThan(0);
  });
  it('reads the mountain\'s own clock', () => {
    expect(zonedMs('2026-12-29T09:00', 'America/Denver')).toBe(Date.UTC(2026, 11, 29, 16));
    expect(zonedMs('2027-03-14T12:00', 'America/New_York')).toBe(Date.UTC(2027, 2, 14, 16));   // the day clocks change
    expect(zonedMs('2026-12-29T09:00', 'Asia/Tokyo')).toBe(Date.UTC(2026, 11, 29, 0));
  });
  it('puts the shadow of a ridge on the side away from the sun', () => {
    const ridge = (x) => (Math.abs(x - 2000) < 100 ? 600 : 0), n = 40;
    const s = shadowMap(ridge, 4000, 4000, { alt: Math.PI / 6, az: Math.PI / 2 }, n);   // sun low in the east
    const at = (x) => s[20 * n + Math.floor((x / 4000) * n)];
    expect(at(1600)).toBe(0); expect(at(2600)).toBe(255); expect(at(300)).toBe(255);
    expect(shadowMap(heightGrid(ridge, 4000, 4000, n), 4000, 4000, { alt: Math.PI / 6, az: Math.PI / 2 }, n)).toEqual(s);   // heights read once give the same
    expect(shadowMap(ridge, 4000, 4000, { alt: -0.1, az: 1 }, n).every((v) => v === 0)).toBe(true);
  });
});
