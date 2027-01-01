import { describe, it, expect, vi, afterEach } from 'vitest';
import { LAYERS, DRY, precipColour, SCALES, layerOpen, layerDays, hoursOf, tempAt, precipAt, dayPrecipAt, windAt, freezingAt, colourAt, rampFor, scaleAt, sunAt, zonedMs, shadowMap, heightGrid, siteAt, hourPrecipAt, siteNow } from '../src/maplayers.js';
import { createLayersUi } from '../src/layersui.js';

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
    expect(rampFor('snow', { ...O, summit: old }, 500, 3000)).toBe(null);
    expect(colourAt('temp', 1500, { ...O, hour: undefined })).toBe(null);
  });
  it('the freezing level is where the temperature layer crosses 0 degrees, whatever level the forecast sends', () => {
    const at = (ts, tb) => { const o = { ...O, summit: site({ temperature_2m: ts, freezing_level_height: 1200 }), base: site({ temperature_2m: tb, freezing_level_height: 1200 }) }; return { o, z: freezingAt(o.summit, o.base, 30, TOP, BOT) }; };
    expect(at(-5, 5).z).toBe(1750);                          // between the two heights
    expect(at(2, 9).z).toBeCloseTo(TOP + 2 / 0.0065, 6);     // above a warm summit
    expect(at(-9, -2).z).toBeCloseTo(BOT - 2 / 0.0065, 6);   // below a cold base
    expect(at(null, 1.3).z).toBeCloseTo(BOT + 200, 6);       // only one height known
    for (const [ts, tb] of [[-5, 5], [2, 9], [-9, -2], [null, 1.3], [-8, 3], [0, 4]]) {
      const { o, z } = at(ts, tb);
      expect(colourAt('freeze', z + 1, o)).toEqual(colourAt('freeze', 9000, o));
      expect(colourAt('freeze', z - 1, o)).toEqual(colourAt('freeze', -9000, o));
      expect(colourAt('freeze', z + 1, o)).not.toEqual(colourAt('freeze', z - 1, o));
    }
  });
  it('a valley colder than the summit has no single freezing level; its colours still follow the temperature', () => {
    const o = { ...O, summit: site({ temperature_2m: 4 }), base: site({ temperature_2m: -4 }) };
    expect(freezingAt(o.summit, o.base, 30, TOP, BOT)).toBe(null);
    expect(colourAt('freeze', BOT + 50, o)).not.toEqual(colourAt('freeze', TOP - 50, o));
    expect(rampFor('freeze', o, 500, 3000)).toHaveLength(1024);
  });
  it('the present hour comes from the clock at the mountain, never earlier than the forecast starts', () => {
    const at = (h, m = 0) => siteNow(summit, 'America/Denver', Date.UTC(2027, 0, 10, h + 7, m));
    expect(at(14, 40).current.time).toBe('2027-01-10T14:00');
    expect(hoursOf(at(14, 40), '2027-01-10')).toHaveLength(10);
    expect(layerDays(at(25))).toEqual(['2027-01-11']);   // saved yesterday
    expect(at(8)).toBe(summit);
    expect(siteNow(summit, 'Asia/Kolkata', Date.UTC(2027, 0, 10, 9, 10)).current.time).toBe('2027-01-10T14:30');   // the server's half-hour labels
  });
  it('keeps seven days in the week the clocks go forward', () => {
    const start = Date.UTC(2027, 2, 9, 7), time = Array.from({ length: 168 }, (_, i) => siteNow({}, 'America/Denver', start + i * 3600e3).current.time);
    expect(new Set(time.map((x) => x.slice(0, 10))).size).toBe(8);
    const w = { current: { time: time[0] }, hourly: { time } };
    expect(layerDays(w)).toHaveLength(7);
    expect(layerDays({ ...w, current: { time: time[30] } }).at(-1)).toBe('2027-03-15');   // a day later, still not the lone hour
  });
  it('every weather layer fills a strip; the freezing layer changes colour at the level', () => {
    for (const id of ['snow', 'freeze', 'temp', 'wind']) expect(rampFor(id, O, 500, 3000)).toHaveLength(1024);
    const z = freezingAt(summit, base, O.hour, TOP, BOT);
    expect(colourAt('freeze', z - 1, O)).not.toEqual(colourAt('freeze', z + 1, O));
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
    expect(colourAt('snow', TOP, { ...O, summit: little, base: little, hourly: true })).toEqual(DRY);
    expect(colourAt('snow', TOP, { ...O, hourly: true })).not.toEqual(DRY);
  });
  it('shows how much falls: snow in cold colours, rain in warm ones, more of it darker, and never the grey of dry', () => {
    const light = (c) => 0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    for (const hourly of [false, true]) {
      const max = hourly ? 6 : 60;
      let lastS = 999, lastR = 999;
      for (let x = max / 50; x <= max; x += max / 50) {
        const s = precipColour({ snow: x, rain: 0 }, hourly), r = precipColour({ snow: 0, rain: x }, hourly);
        expect(s[2]).toBeGreaterThan(s[0]); expect(r[0]).toBeGreaterThan(r[2]);
        expect(light(s)).toBeLessThan(lastS); expect(light(r)).toBeLessThan(lastR);
        [lastS, lastR] = [light(s), light(r)];
      }
      for (let f = 0; f <= 1; f += 0.05) for (const x of [max / 30, max / 6, max]) { const c = precipColour({ snow: x * f, rain: x * (1 - f) }, hourly).slice(0, 3); expect(Math.max(...c) - Math.min(...c)).toBeGreaterThan(25); }
      expect(precipColour({ snow: 0, rain: 0 }, hourly)).toEqual(DRY);
    }
  });
  it('scales run upward and hold their ends', () => {
    for (const s of Object.values(SCALES)) { for (let i = 1; i < s.length; i++) expect(s[i][0]).toBeGreaterThan(s[i - 1][0]); expect(scaleAt(s, 1e6)).toEqual(s.at(-1).slice(1)); expect(scaleAt(s, -1e6)).toEqual(s[0].slice(1)); }
    expect(scaleAt(SCALES.steep, 0)[3]).toBeGreaterThan(0.6);   // the whole mountain is coloured, flat ground too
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

describe('the layer panel', () => {
  afterEach(() => { vi.useRealTimers(); vi.unstubAllGlobals(); });
  /** The panel with a page of empty elements: what it writes is read back from #layer-panel's HTML. */
  function open({ hour = 8, tb = 3, ts = -8 } = {}) {
    vi.useFakeTimers({ toFake: ['Date'], now: Date.UTC(2027, 0, 10, hour + 7) });
    const on_ = {}, els = {}, el = (id) => (els[id] ||= { dataset: {}, style: { setProperty() {} }, innerHTML: '', offsetHeight: 0, classList: { add() {}, remove() {}, toggle() {} }, setAttribute() {}, contains: () => false, querySelector: () => null, focus() {} });
    vi.stubGlobal('cancelAnimationFrame', () => {});
    vi.stubGlobal('document', { querySelector: (s) => (['#layers', '#layers-btn', '#layers-tray', '#layer-panel'].includes(s) ? el(s) : null), body: el('body'), documentElement: el('html'), activeElement: null, addEventListener(name, f) { (on_[name] ||= []).push(f); } });
    const days = (from, n) => ({ current: { time: `2027-01-${from}T08:00` }, hourly: { time: Array.from({ length: 24 * n }, (_, i) => `2027-01-${from + Math.floor(i / 24)}T${String(i % 24).padStart(2, '0')}:00`) } });
    const forecast = (from, n = 4) => { const s = (t) => { const w = days(from, n); for (const [k, v] of Object.entries({ temperature_2m: t, snowfall: 1, rain: 0, wind_speed_10m: 5 })) w.hourly[k] = w.hourly.time.map(() => v); return w; }; return { at: Date.now(), summit: s(ts), base: s(tb) }; };
    const map = () => ({ layer: null, mode: '3d', layerRange: () => [500, 3000], setLayer(l) { this.layer = l; } });
    const w = { map: map(), wx: { data: forecast(10) }, pass: true, refreshed: 0 };
    const ui = createLayersUi({ map: () => w.map, place: () => ({ id: 'x', tz: 'America/Denver', lat: 40, lon: -106, top: TOP, base: BOT }), weather: () => w.wx, refresh: () => { w.refreshed++; }, pass: () => w.pass, upsell() {}, busy: () => false, changed() {},
      fmt: { temp: String, wind: String, snow: String, snowHour: String, rain: String, height: String, time: (h, m) => `${h}:${String(m).padStart(2, '0')}`, day: (x, i, far) => (far ? `date ${x}` : x) } });
    const html = () => els['#layer-panel'].innerHTML, on = () => /class="on(?: rough)?" aria-pressed="true">([^<]*)/.exec(html())?.[1], time = () => /<b aria-hidden="true">([^<]*)/.exec(html())?.[1];
    const fire = (name, target = {}) => on_[name].forEach((f) => f({ target }));
    return { w, ui, map, forecast, html, on, time, fire, clock: (day, h) => vi.setSystemTime(Date.UTC(2027, 0, day, h + 7)) };
  }

  it('leaves nothing of the last mountain\'s layer on the next one', () => {
    const { w, ui, map } = open();
    ui.act('layer-pick', { id: 'steep' });
    expect(w.map.layer).toBeTruthy();
    w.map = map(); ui.render();   // drawn once while the next mountain is still being set up
    ui.reset(); ui.render();
    expect(w.map.layer).toBe(null);
    expect(ui.layer()).toBe(null);
  });
  it('opens small, and shows the scale, the heights and the explanations when asked', () => {
    const { ui, html } = open();
    ui.act('layer-pick', { id: 'temp' });
    expect(html()).toContain('ly-line'); expect(html()).not.toContain('ly-scale'); expect(html()).not.toContain('ly-note');
    ui.act('layer-more');
    expect(html()).toContain('ly-nums'); expect(html()).toContain('ly-scale'); expect(html()).toContain('without wind chill');
    ui.act('layer-more');
    ui.act('layer-pick', { id: 'steep' });
    expect(html()).toContain('Not avalanche information.');   // never only in the large panel
    ui.act('layer-more');   // large for this layer only: the next one opens small again, and so does this one
    expect(html()).toContain('aria-expanded="true"');
    ui.act('layer-pick', { id: 'temp' });
    expect(html()).toContain('aria-expanded="false"'); expect(html()).toContain('ly-line');
    ui.act('layer-more'); ui.act('layer-day', { i: '1' });
    expect(html()).toContain('aria-expanded="true"');   // another day keeps it as it is
    ui.act('layer-off'); ui.act('layer-pick', { id: 'temp' });
    expect(html()).toContain('aria-expanded="false"');
  });
  it('goes back to what is free when the pass ends', () => {
    const { w, ui, on } = open();
    ui.act('layer-pick', { id: 'wind' }); ui.act('layer-day', { i: '2' });
    expect(on()).toBe('2027-01-12');
    w.pass = false; ui.render();
    expect(on()).toBe('2027-01-10');
    w.pass = true; ui.act('layer-pick', { id: 'sun' });
    expect(ui.layer()).toBe('sun');
    w.pass = false; ui.render();
    expect(ui.layer()).toBe(null); expect(w.map.layer).toBe(null);
  });
  it('starts at the hour it is now and asks for a new forecast on each pick', () => {
    const { w, ui, time, clock } = open();
    ui.act('layer-pick', { id: 'temp' });
    expect(time()).toBe('8:00');
    clock(10, 14); ui.render();
    expect(time()).toBe('14:00');
    ui.act('layer-pick', { id: 'wind' });
    expect(w.refreshed).toBe(2);
  });
  it('keeps the picked day when a new forecast arrives, also after midnight', () => {
    const { w, ui, on, clock, forecast } = open();
    ui.act('layer-pick', { id: 'temp' }); ui.act('layer-day', { i: '2' });
    w.wx = { error: 'no answer' }; ui.render();
    w.wx = { data: forecast(10) }; ui.render();
    expect(on()).toBe('2027-01-12');
    clock(11, 9); w.wx = { data: forecast(11) }; ui.render();
    expect(on()).toBe('2027-01-12');
    clock(13, 9); ui.render();   // that day is over
    expect(on()).toBe('2027-01-13');
  });
  it('snow and rain go on after the seven days, to day 15, and closes when the pass ends', () => {
    const { w, ui, html, on, forecast } = open();
    const site = { snowCm: 6, rainMm: 0 }, later = Array.from({ length: 9 }, (_, k) => ({ date: `2027-01-${16 + k}`, models: { a: { summit: site, base: site } } }));
    w.wx = { data: { ...forecast(10, 8), outlook: { v: 1, days: later } } };   // eight dates, as when the clocks go forward
    ui.act('layer-pick', { id: 'snow' });
    const dates = () => [...html().matchAll(/data-act="layer-day"[^>]*>([^<]*)/g)].map((m) => m[1]);
    expect(dates()).toHaveLength(15);
    expect(dates().slice(6)).toEqual(['2027-01-16', ...later.slice(1).map((x) => `date ${x.date}`)]);
    ui.act('layer-day', { i: '10' });
    expect(on()).toBe('date 2027-01-20'); expect(w.map.layer.ramp).toBeTruthy();
    w.wx = { data: { ...w.wx.data, at: 1 } }; ui.render();
    expect(on()).toBe('date 2027-01-20');
    w.pass = false; ui.render();
    expect(on()).toBe('Rest of today');
    w.pass = true; ui.act('layer-day', { i: '10' }); ui.act('layer-pick', { id: 'temp' });   // no other layer has that day
    expect(dates()).toHaveLength(7); expect(on()).toBe('2027-01-10');
  });
  it('shows the day\'s snow and rain as a sum, or hour by hour', () => {
    const { w, ui, html, time } = open();
    for (const k of ['summit', 'base']) w.wx.data[k].hourly.rain = w.wx.data[k].hourly.time.map(() => 1);
    ui.act('layer-pick', { id: 'snow' });
    expect(time()).toBe('0:00'); expect(html()).toContain('Snow <b>16</b>');   // 16 hours left today, 1 cm and 1 mm in each
    expect(html()).toContain('❄'); expect(html()).toContain('💧');
    const sum = [...w.map.layer.ramp];
    ui.act('layer-by', { i: '1' });
    expect(time()).toBe('8:00'); expect(html()).toContain('Snow <b>1</b>');
    expect([...w.map.layer.ramp]).not.toEqual(sum);
    ui.act('layer-pick', { id: 'temp' }); ui.act('layer-pick', { id: 'snow' });
    expect([...w.map.layer.ramp]).toEqual(sum);   // starts with the sum again
  });
  it('goes back to today when a day of the outlook is open and the hours are asked for', () => {
    const { w, ui, on, forecast } = open(), site = { snowCm: 6, rainMm: 0 };
    w.wx = { data: { ...forecast(10, 7), outlook: { v: 1, days: [{ date: '2027-01-17', models: { a: { summit: site, base: site } } }] } } };
    ui.act('layer-pick', { id: 'snow' }); ui.act('layer-day', { i: '7' }); ui.act('layer-by', { i: '1' });
    expect(on()).toBe('Rest of today'); expect(w.map.layer.ramp).toBeTruthy();
  });
  it('says how many weather models the outlook of a later day comes from', () => {
    const { w, ui, html, forecast } = open();
    const site = { snowCm: 6, rainMm: 0 }, m = { summit: site, base: site };
    w.wx = { data: { ...forecast(10, 7), outlook: { v: 1, days: [{ date: '2027-01-17', models: { a: m, b: m } }, { date: '2027-01-18', models: { a: m, b: {} } }] } } };
    ui.act('layer-pick', { id: 'snow' }); ui.act('layer-day', { i: '7' });
    expect(html()).toContain('from two weather models');
    ui.act('layer-day', { i: '8' });
    expect(html()).toContain('from one weather model'); expect(html()).not.toContain('two weather models');
    expect(html().match(/class="(on)? rough"/g)).toHaveLength(2);
  });
  it('shows the time of the hour it colours on the days the clocks change', () => {
    const { w, ui, html, time, fire } = open();
    const slide = (h) => { fire('input', { id: 'ly-hour', value: h * 60 }); fire('change', { id: 'ly-hour' }); return time(); };
    const load = (start, n) => {   // the temperature is the hour the clock says
      const times = Array.from({ length: n }, (_, i) => siteNow({}, 'America/Denver', start + i * 3600e3).current.time);
      const s = { current: { time: times[0] }, hourly: { time: times, temperature_2m: times.map((x) => +x.slice(11, 13)) } };
      vi.setSystemTime(start); w.wx = { data: { at: start, summit: s, base: s } }; ui.render();
      ui.act('layer-day', { i: '1' });
    };
    const colours = () => /<span>(?:<i [^>]*><\/i>)?Base <b>([^<]*)<\/b>/.exec(html())[1];
    ui.act('layer-pick', { id: 'temp' });
    load(Date.UTC(2027, 2, 13, 7), 72);   // 14 March has 23 hours
    expect([time(), colours()]).toEqual(['12:00', '12']);
    expect(/min="(-?\d+)" max="(\d+)"/.exec(html()).slice(1)).toEqual(['60', '1440']);
    expect([slide(1), slide(2), slide(2.5), slide(3), slide(23)]).toEqual(['0:00', '1:00', '1:30', '3:00', '23:00']);
    load(Date.UTC(2027, 10, 6, 6), 72);   // 7 November has 25
    expect([time(), colours()]).toEqual(['12:00', '12']);
    expect([slide(-1), slide(0), slide(1), slide(2), slide(24)]).toEqual(['0:00', '1:00', '1:00', '2:00', '0:00']);
  });
  it('the sun stands where it is at the hour shown, also after the clocks changed', () => {
    const { w, ui, clock } = open();
    w.wx = null; clock(10, 8); vi.setSystemTime(Date.UTC(2027, 2, 14, 18));
    ui.act('layer-pick', { id: 'sun' });   // noon without a forecast
    const s = sunAt(Date.UTC(2027, 2, 14, 18), 40, -106);
    expect(w.map.layer.sun.alt).toBeCloseTo(s.alt, 6); expect(w.map.layer.sun.az).toBeCloseTo(s.az, 6);
  });
  it('writes the panel again once the slider is let go, also where it was taken', () => {
    const { ui, time, fire } = open();
    ui.act('layer-pick', { id: 'temp' });
    for (const [name, target, h] of [['mouseup', {}, 10], ['touchend', { id: 'ly-hour' }, 12], ['touchcancel', { id: 'ly-hour' }, 14], ['change', { id: 'ly-hour' }, 16]]) {
      fire('input', { id: 'ly-hour', value: h * 60 });
      fire('touchend', { id: 'other' }); ui.render();
      expect(time()).not.toBe(`${h}:00`);   // a finger is still on it
      fire(name, target);
      expect(time()).toBe(`${h}:00`);
    }
  });
  it('says when the forecast is a saved one, and does not colour the mountain once all of it is past', () => {
    const { w, ui, html, clock } = open();
    ui.act('layer-pick', { id: 'temp' });
    expect(html()).not.toContain('saved forecast');
    w.wx = { data: { ...w.wx.data, stale: true } }; ui.render();
    expect(html()).toContain('This is a saved forecast, from Sunday');
    clock(20, 9); ui.render();
    expect(html()).toContain('does not cover'); expect(w.map.layer).toBe(null);
  });
  it('shows the height of the line on the map, or says why there is none', () => {
    const one = open({ ts: -5, tb: 5 });
    one.ui.act('layer-pick', { id: 'freeze' });
    expect(one.w.map.layer.line).toBe(1750); expect(one.html()).toContain('<b>1750</b>');
    const two = open({ ts: 4, tb: -4 });
    two.ui.act('layer-pick', { id: 'freeze' });
    expect(two.w.map.layer.line).toBe(null); expect(two.w.map.layer.ramp).toBeTruthy(); expect(two.html()).toContain('at more than one height');
  });
});
