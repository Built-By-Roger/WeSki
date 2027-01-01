import { describe as group, it, expect, vi, afterEach } from 'vitest';
import { box, project, coverage, frameTimes, dbzOf, isSnowColour, toGrid, cellColour, describe, trend, inMosaic, SIZE, HALF_KM, MIN_DBZ, dbzOfForecast, futureFrames, outlook, FUTURE_HOURS, sourceOf, onThirdHour, dbzOfRain, dbzOfCaRain, dbzOfCaSnow, dbzOfCaModel, dbzOfJp, dbzOfDe, dbzOfEuModel, inEurope, rainSnowGrid, tilesFor, liveTimes, fitTicks } from '../src/radar.js';
import { imageUrl, latestTime, allTimes, tileUrl, canadaPlan, japanPlan, europePlan, radarResponse, pickRun } from '../worker/radar.js';
import VIEW from '../src/radar_coverage.json';
import INDEX from '../public/data/index.json';

const blank = (n) => new Uint8ClampedArray(n * n * 4);
const paint = (img, n, x, y, [r, g, b]) => { const o = (y * n + x) * 4; img[o] = r; img[o + 1] = g; img[o + 2] = b; img[o + 3] = 255; };
// colours the service uses: about 30 dBZ (green) and its snow grey
const GREEN = [0, 200, 0], SNOW = [200, 200, 200], RAIN = [4, 80, 164];

group('radar picture maths', () => {
  it('frames the mountain in the middle of a square 260 km across', () => {
    const bx = box(44.53, -72.78);
    expect(project(44.53, -72.78, bx).map((v) => +v.toFixed(3))).toEqual([0.5, 0.5]);
    const [x] = project(44.53, -72.78 + 100 / (111.32 * Math.cos(44.53 * Math.PI / 180)), bx);   // 100 km east
    expect((x - 0.5) * 2 * HALF_KM).toBeCloseTo(100, 0);
    const [, y] = project(44.53 + 100 / 111.2, -72.78, bx);                                     // 100 km north
    expect((0.5 - y) * 2 * HALF_KM).toBeGreaterThan(97);
    expect((0.5 - y) * 2 * HALF_KM).toBeLessThan(103);
  });
  it('asks for the same 10-minute marks whoever is looking', () => {
    const a = frameTimes('2026-11-30T23:55:56.000Z'), b = frameTimes('2026-11-30T23:51:02.000Z');
    expect(a).toEqual(b);
    expect(a).toHaveLength(7);
    expect(a[6]).toBe('2026-11-30T23:50:00Z');
    expect(a[0]).toBe('2026-11-30T22:50:00Z');
    expect(frameTimes('nonsense')).toEqual([]);
  });
  it('reads strength from the service colours, weak to strong', () => {
    expect(dbzOf(...GREEN)).toBeGreaterThan(MIN_DBZ);
    expect(isSnowColour(...SNOW)).toBe(true);
    expect(isSnowColour(...RAIN)).toBe(false);
    expect(cellColour(10, 1)[2]).toBe(255);                    // snow is blue to white
    expect(cellColour(50, 0)[0]).toBeGreaterThan(cellColour(10, 0)[0]);   // heavy rain is red, light is green
  });
  it('turns two pictures into snow and rain cells', () => {
    const n = 20, ref = blank(n), type = blank(n);
    paint(ref, n, 3, 3, GREEN); paint(type, n, 3, 3, SNOW);
    paint(ref, n, 5, 5, GREEN); paint(type, n, 5, 5, RAIN);
    paint(ref, n, 7, 7, GREEN);                                // no type given here
    const cold = toGrid(ref, type, n, true), warm = toGrid(ref, type, n, false);
    expect([cold.snow[3 * n + 3], cold.snow[5 * n + 5], cold.snow[7 * n + 7]]).toEqual([1, 0, 1]);
    expect(warm.snow[7 * n + 7]).toBe(0);
    expect(cold.dbz[0]).toBe(0);
  });
  it('says what is over the mountain and where the nearest weather is', () => {
    const n = SIZE, ref = blank(n), type = blank(n), c = n / 2;
    for (let y = -2; y <= 2; y++) for (let x = -2; x <= 2; x++) { paint(ref, n, c + x, c + y, GREEN); paint(type, n, c + x, c + y, SNOW); }
    expect(describe(toGrid(ref, type, n, true)).over).toBe('snow');
    const ref2 = blank(n);
    for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) paint(ref2, n, c - 50 + x, c + 50 + y, GREEN);   // 50+ km south-west
    const far = describe(toGrid(ref2, null, n, false));
    expect(far.over).toBe(null);
    expect(far.kind).toBe('rain');
    expect(far.dir).toBe('SW');
    expect(far.nearKm).toBeGreaterThan(55);
    expect(far.nearKm).toBeLessThan(70);
    const speck = blank(n); paint(speck, n, c + 30, c, GREEN);
    expect(describe(toGrid(speck, null, n, false)).nearKm).toBe(null);          // one cell is not weather
    expect(describe(toGrid(blank(n), null, n, false))).toEqual({ over: null, nearKm: null, dir: null, kind: null });
    expect(trend({ over: null, nearKm: 30 }, { over: null, nearKm: 60 })).toBe('closer');
    expect(trend({ over: null, nearKm: 60 }, { over: null, nearKm: 30 })).toBe('away');
    expect(trend({ over: null, nearKm: 32 }, { over: null, nearKm: 30 })).toBe(null);
  });
});

group('radar coverage', () => {
  const at = (id) => coverage(INDEX.find((r) => r.id === id));
  it('shows the picture only where a radar sees the mountain', () => {
    expect(at('stowe').tier).toBe('good');
    expect(at('alta-snowbird').tier).toBe('good');
    expect(at('steamboat').tier).toBe('poor');
    expect(at('zermatt')).toMatchObject({ tier: 'poor', src: 'fr' });          // the German radars are far away: forecast pictures only
    expect(coverage({ lat: 50.1, lon: -122.9, base: 650, region: 'British Columbia, Canada' }).tier).toBe('good');   // Whistler
    expect(at('whistler-blackcomb')).toMatchObject({ tier: 'good', src: 'ca' });
    expect(at('alyeska').src).toBe('ak');
    expect(at('niseko-united')).toMatchObject({ tier: 'good', src: 'jp' });
    expect(coverage(null).tier).toBe('none');
  });
  it('sees the Alps by the German radars only as far as their composite reaches, never above limited', () => {
    for (const id of ['kitzski', 'saalbach', 'solden', 'st-anton-st-christoph-stuben', 'silvretta-arena-ischgl-samnaun']) expect(at(id)).toMatchObject({ tier: 'limited', src: 'eu' });
    expect(at('pizol')).toMatchObject({ tier: 'limited', site: 'Memmingen' });
    for (const id of ['alta-badia', 'val-gardena-groden-gherdeina']) expect(at(id)).toMatchObject({ tier: 'poor', src: 'eu', site: null });
    // France and western Switzerland: the same German-radar tier ('fr' is 'eu' until Météo-France's pictures are on, #558)
    for (const id of ['val-thorens', 'les-contamines', 'brevent-flegere-chamonix', 'zermatt']) expect(at(id)).toMatchObject({ tier: 'poor', src: 'fr', site: null });
    expect(INDEX.filter((r) => ['eu', 'fr'].includes(coverage(r).src)).length).toBeGreaterThanOrEqual(21);
  });
  it('gives every built mountain a tier', () => {
    const tiers = { good: 0, limited: 0, poor: 0, none: 0 };
    for (const r of INDEX) tiers[coverage(r).tier]++;
    expect(tiers.good).toBeGreaterThan(40);
    expect(tiers.good + tiers.limited + tiers.poor + tiers.none).toBe(INDEX.length);
  });
  it('allows for ridges between the radar and the mountain (#268)', () => {
    // Mammoth sits behind the Sierra crest from its nearest radar (Hanford): only a higher beam clears it
    const m = at('mammoth');
    expect(['limited', 'poor']).toContain(m.tier);
    expect(m.ridges).toBe(true);
    expect(m.tilt).toBeGreaterThan(0.5);
    for (const id of ['stowe', 'jay-peak', 'sugarbush', 'hunter-mountain', 'sunday-river', 'wachusett']) expect(at(id).tier).toBe('good');
    // a mountain not in the table: distance and the earth's curve alone, as before
    const plain = coverage({ id: 'nowhere', lat: 44.53, lon: -72.78, base: 400, region: 'Vermont, USA' });
    expect(plain.tier).toBe('good');
    expect(plain.ridges).toBe(false);
    expect(coverage({ id: 'x', lat: 44.53, lon: -72.78, base: 400 }, { x: ['KCXX', 30, 3200, 2.4, 1] })).toEqual({ tier: 'poor', site: 'KCXX', km: 30, above: 3200, tilt: 2.4, ridges: true, src: 'us' });
  });
  it('has the ridge check for every US mountain in the index (rerun tools/radar_coverage.py after adding some)', () => {
    const missing = INDEX.filter((r) => /USA$/.test(r.region || '') && inMosaic(r.lat, r.lon) && !VIEW[r.id]).map((r) => r.id);
    expect(missing).toEqual([]);
  });
  it('knows the lower 48 states', () => {
    expect(inMosaic(44.5, -72.8)).toBe(true);
    expect(inMosaic(61.2, -149.9)).toBe(false);       // Alaska
    expect(inMosaic(46, 7.7)).toBe(false);
  });
});

group('forecast pictures', () => {
  const init = '2026-11-30T23:00:00Z', now = Date.parse('2026-12-01T00:59:00Z');
  it('asks for every quarter of an hour of the newest model run', () => {
    const f = futureFrames(init, now);
    expect(f.length).toBe(FUTURE_HOURS * 4);
    expect(f[0]).toEqual({ m: '0135', time: '2026-12-01T01:15:00Z' });   // 00:59 is too close to 01:00 to call it "next"
    expect(f[1].m).toBe('0150');
    expect(f.at(-1)).toEqual({ m: '0840', time: '2026-12-01T13:00:00Z' });
    expect(futureFrames(init, Date.parse('2026-12-01T00:20:00Z'))[0].time).toBe('2026-12-01T00:30:00Z');
  });
  it('stops where the model run ends, and gives nothing for a bad run time', () => {
    const f = futureFrames(init, Date.parse('2026-12-01T10:10:00Z'));
    expect(f.at(-1).m).toBe('1080');
    expect(f.length).toBe(28);
    expect(futureFrames('nonsense', now)).toEqual([]);
  });
  it('reads strength from the forecast colours', () => {
    expect(dbzOfForecast(0, 0, 0)).toBe(-99);
    expect(dbzOfForecast(1, 2, 3)).toBe(-99);          // not a colour of the table
    expect(dbzOfForecast(255, 0, 0)).toBeGreaterThan(40);
  });
  it('says when snow starts, stops or stays', () => {
    const fr = (...o) => o.map((over, i) => ({ time: `T${i}`, say: { over } }));
    expect(outlook([], null)).toBe(null);
    expect(outlook(fr(null, null, null))).toEqual({ kind: 'none' });
    expect(outlook(fr(null, 'snow', 'snow'))).toEqual({ kind: 'starts', what: 'snow', time: 'T1' });
    expect(outlook(fr('snow', 'snow', 'snow'), 'snow')).toEqual({ kind: 'stays', what: 'snow' });
    expect(outlook(fr('snow', null, 'snow', null, null), 'snow', 2)).toEqual({ kind: 'stops', what: 'snow', time: 'T3' });   // a short gap is not the end
    expect(outlook(fr('snow', null, null, null, 'snow', null, null, null, null), 'snow')).toEqual({ kind: 'stops', what: 'snow', time: 'T5' });
    expect(outlook(fr('rain', 'rain', null), 'rain')).toEqual({ kind: 'stops', what: 'rain', time: 'T2' });
  });
  it('goes by the pictures\' own times when they are not evenly spaced', () => {
    const at = (min, over) => ({ time: new Date(Date.UTC(2026, 11, 2, 12, min)).toISOString(), say: { over } });
    // every 15 minutes for an hour, then hourly: one dry hour from 13:00 is one picture
    const fr = [at(15, 'snow'), at(30, null), at(45, 'snow'), at(60, 'snow'), at(120, null), at(180, null)];
    expect(outlook(fr, 'snow', 'hour').time).toBe(at(120).time);
  });
});

group('radar outside the lower 48 states', () => {
  const now = Date.parse('2026-12-02T17:56:00Z');
  it('picks the source by region, then by place', () => {
    expect(sourceOf({ lat: 44.53, lon: -72.78, region: 'Vermont, USA' })).toBe('us');
    expect(sourceOf({ lat: 46.21, lon: -74.58, region: 'Quebec, Canada' })).toBe('ca');      // inside the US mosaic's box, but Canada's
    expect(sourceOf({ lat: 60.96, lon: -149.06, region: 'Alaska, USA' })).toBe('ak');
    expect(sourceOf({ lat: 42.87, lon: 140.66, region: 'Hokkaido Prefecture, Japan' })).toBe('jp');
    // France and western Switzerland beyond the German radars: Météo-France's when the server has its key (#558)
    expect(sourceOf({ lat: 45.92, lon: 7.73, region: 'Valais, Switzerland' })).toBe('fr');
    expect(sourceOf({ lat: 45.92, lon: 7.73, region: 'Valais, Switzerland / Aosta Valley, Italy' })).toBe('fr');
    expect(sourceOf({ lat: 45.25, lon: 6.6, region: 'Savoie, France' })).toBe('fr');
    expect(sourceOf({ lat: 46.98, lon: 9.43, region: 'St. Gallen, Switzerland' })).toBe('eu');    // Pizol: the German radar reaches it
    expect(sourceOf({ lat: 46.5, lon: 11.8, region: 'Bolzano/Bozen, Italy' })).toBe('eu');
    expect(sourceOf({ lat: 42.76, lon: 0.46, region: 'Haute-Garonne, France' })).toBe(null);   // the Pyrenees: no card, as before
    expect(sourceOf({ lat: 47.3, lon: 12.3, region: 'Tyrol, Austria' })).toBe('eu');
    expect(sourceOf({ lat: 47.6, lon: 11.2, region: 'Bavaria, Germany' })).toBe('eu');
    expect(sourceOf({ lat: 45.9, lon: 6.9 })).toBe('eu');
    expect(sourceOf({ lat: 60.4, lon: 8.5, region: 'Norway' })).toBe(null);
    expect(sourceOf({ lat: 16.2, lon: -61.5, region: 'Guadeloupe, France' })).toBe(null);
    expect(inEurope(46, 7.7)).toBe(true);
    expect(inEurope(51.5, 7.7)).toBe(false);
    expect(sourceOf({ lat: 50.1, lon: -122.9 })).toBe('ca');
    expect(sourceOf(null)).toBe(null);
  });
  it('turns rain and snow rates into radar strength', () => {
    expect(dbzOfRain(1)).toBeCloseTo(23, 0);
    expect(dbzOfRain(0)).toBe(-99);
    expect(dbzOfCaRain(0x99, 0xcc, 0xff)).toBeCloseTo(dbzOfRain(Math.sqrt(0.1)), 5);   // the lightest step, 0.1 to 1 mm/h
    expect(dbzOfCaRain(0xff, 0, 0)).toBeGreaterThan(45);
    expect(dbzOfCaSnow(0x99, 0xcc, 0xff)).toBeLessThan(dbzOfCaSnow(0x00, 0xcc, 0x00));
    expect(dbzOfCaRain(1, 2, 3)).toBe(-99);                                            // not a colour of the scale
    expect(dbzOfCaModel(0, 0, 0x7f)).toBeLessThan(MIN_DBZ);                             // a trace: not shown
    expect(dbzOfCaModel(0x99, 0xfe, 0x65)).toBeGreaterThan(20);
    expect(dbzOfJp(0xf2, 0xf2, 0xff)).toBeGreaterThan(MIN_DBZ);
    expect(dbzOfJp(0xfa, 0xf5, 0)).toBeGreaterThan(dbzOfJp(0x21, 0x8c, 0xff));
  });
  it('reads Canada\'s rain and snow pictures into one grid', () => {
    const n = 10, rain = blank(n), snow = blank(n);
    paint(rain, n, 1, 1, [0x00, 0xff, 0x66]);
    paint(snow, n, 2, 2, [0x00, 0x99, 0xff]);
    paint(rain, n, 2, 2, [0x99, 0xcc, 0xff]);
    const g = rainSnowGrid(rain, snow, n);
    expect([g.snow[11], g.snow[22]]).toEqual([0, 1]);
    expect(g.dbz[11]).toBeGreaterThan(MIN_DBZ);
    expect(g.dbz[0]).toBe(0);
    expect(rainSnowGrid(null, snow, n).dbz[22]).toBeGreaterThan(0);
  });
  it('finds the map tiles under the picture', () => {
    const bx = box(42.87, 140.66), tl = tilesFor(bx, 8);
    expect(tl.length).toBeGreaterThanOrEqual(9);
    for (const t of tl) { expect(t.left).toBeLessThan(1); expect(t.left + t.w).toBeGreaterThan(0); expect(t.top).toBeLessThan(1); expect(t.top + t.h).toBeGreaterThan(0); }
    expect(Math.min(...tl.map((t) => t.left))).toBeLessThanOrEqual(0);
    expect(Math.max(...tl.map((t) => t.left + t.w))).toBeGreaterThanOrEqual(1);
  });
  it('picks the live pictures about 20 and 40 minutes apart', () => {
    const every6 = Array.from({ length: 30 }, (_, k) => new Date(Date.parse('2026-12-02T15:00:00Z') + k * 6 * 60e3).toISOString());
    expect(liveTimes(every6, 18)).toEqual(['2026-12-02T17:18:00Z', '2026-12-02T17:36:00Z', '2026-12-02T17:54:00Z']);
    expect(liveTimes([])).toEqual([]);
  });
  it('reads GeoMet\'s periods of time', () => {
    const caps = '<Dimension name="time" units="ISO8601" default="2026-12-02T17:48:00Z">2026-12-02T14:48:00Z/2026-12-02T17:48:00Z/PT6M</Dimension><Dimension name="reference_time" default="2026-12-02T12:00:00Z">2026-12-01T06:00:00Z/2026-12-02T12:00:00Z/PT6H</Dimension>';
    expect(allTimes(caps)).toHaveLength(31);
    expect(latestTime(caps)).toBe('2026-12-02T17:48:00Z');
    expect(allTimes(caps, 'reference_time', true)).toEqual(['2026-12-02T12:00:00Z']);
    const model = '<Dimension name="time">2026-12-02T13:00:00Z/2026-12-04T12:00:00Z/PT1H</Dimension><Dimension name="reference_time" default="2026-12-02T12:00:00Z">x</Dimension>';
    const plan = canadaPlan(caps, model, now);
    expect(plan.live.map((f) => f.time)).toEqual(['2026-12-02T17:12:00Z', '2026-12-02T17:30:00Z', '2026-12-02T17:48:00Z']);
    expect(plan.live[0].qs).toBe('l=s&t=2026-12-02T17:12:00Z');
    expect(plan.future).toHaveLength(12);
    expect(plan.future[0]).toEqual({ time: '2026-12-02T19:00:00Z', q: 'l=f&t=2026-12-02T19:00:00Z&init=2026-12-02T12:00:00Z', soft: true });
    expect(plan.made).toBe('2026-12-02T12:00:00Z');
    const odd = canadaPlan(caps, '<Dimension name="time">2026-12-02T13:00:00Z/2026-12-04T12:00:00Z/PT1H</Dimension><Dimension name="reference_time" default="not a time">x</Dimension>', now);
    expect(odd.live).toHaveLength(3);
    expect(odd).toMatchObject({ future: [], made: null });
  });
  it('builds Canada\'s picture requests and refuses others', () => {
    const q = { src: 'ca', l: 'b', lat: '50.08', lon: '-122.87', t: '2026-12-02T17:48:00Z' };
    expect(imageUrl(q, now)).toContain('layers=RADAR_1KM_RRAI&');
    expect(imageUrl({ ...q, l: 's' }, now)).toContain('styles=RADARURPPRECIPS14&');
    expect(imageUrl({ ...q, l: 'f', t: '2026-12-02T20:00:00Z', init: '2026-12-02T12:00:00Z' }, now)).toContain('dim_reference_time=2026-12-02T12:00:00Z');
    expect(imageUrl({ ...q, l: 'f', t: '2026-12-02T20:00:00Z', init: '2026-12-02T12:30:00Z' }, now)).toBe(null);
    expect(imageUrl({ ...q, l: 'constructor' }, now)).toBe(null);
    expect(imageUrl({ ...q, lat: '46.0', lon: '7.7' }, now)).toBe(null);
    expect(imageUrl({ ...q, t: '2026-12-01T17:48:00Z' }, now)).toBe(null);
    expect(imageUrl({ src: 'ak', l: 'b', lat: '60.96', lon: '-149.06', t: '2026-12-02T17:50:00Z' }, now)).toContain('/alaska/ows?');
    expect(imageUrl({ src: 'ak', l: 'ws', lat: '60.96', lon: '-149.06', t: '2026-12-02T17:50:00Z' }, now)).toBe(null);
  });
  it('builds the German radar and ICON-EU picture requests and refuses others', () => {
    const q = { src: 'eu', l: 'b', lat: '47.15', lon: '10.21', t: '2026-12-02T17:50:00Z' };
    const live = imageUrl(q, now);
    expect(live).toContain('https://maps.dwd.de/geoserver/dwd/wms?');
    expect(live).toContain('layers=dwd:Radar_rv_product_1x1km_ger&');
    expect(live).toContain('styles=&');
    expect(live).toContain('time=2026-12-02T17:50:00Z');
    expect(imageUrl({ ...q, lat: '47.1512', lon: '10.2134' }, now)).toBe(live);
    const f = { ...q, l: 'f', t: '2026-12-02T20:00:00Z', init: '2026-12-02T12:00:00Z' };
    expect(imageUrl(f, now)).toContain('layers=dwd:Icon-eu_reg00625_fd_sl_TOTPREC01H&');
    expect(imageUrl(f, now)).toContain('dim_reference_time=2026-12-02T12:00:00Z');
    expect(imageUrl({ ...f, t: '2026-12-05T19:00:00Z' }, now)).toBe(null);                    // past the end of the run
    expect(imageUrl({ ...f, t: '2026-12-02T12:00:00Z' }, now)).toBe(null);                    // the run's own start is not a forecast
    expect(imageUrl({ ...f, init: '2026-12-02T13:00:00Z' }, now)).toBe(null);                 // runs start at 00, 06, 12 and 18
    expect(imageUrl({ ...f, init: '2026-12-02T18:00:00Z' }, now)).toBe(null);                 // not run yet
    expect(imageUrl({ ...f, init: '2026-11-30T12:00:00Z' }, now)).toBe(null);                 // too old
    expect(imageUrl({ ...f, t: '2026-12-02T20:30:00Z' }, now)).toBe(null);                    // not a whole hour
    expect(imageUrl({ ...q, t: '2026-12-02T17:51:00Z' }, now)).toBe(null);                    // not a 5-minute mark
    expect(imageUrl({ ...q, t: '2026-12-02T10:50:00Z' }, now)).toBe(null);                    // too old
    expect(imageUrl({ ...q, t: '2026-12-02T17:50:00Z&layers=x' }, now)).toBe(null);
    expect(imageUrl({ ...q, l: 'constructor' }, now)).toBe(null);
    expect(imageUrl({ ...q, lat: '51.5', lon: '7.7' }, now)).toBe(null);                      // outside the Alps' box
    expect(imageUrl({ ...q, lat: 'x' }, now)).toBe(null);
  });
  describe('europePlan', () => {
    const rv = '<Dimension name="time" default="current" units="ISO8601">2026-11-29T00:00:00.000Z/2026-12-02T19:55:00.000Z/PT5M</Dimension><Dimension name="REFERENCE_TIME" default="2026-12-02T17:50:00.000Z" units="ISO8601">2026-12-02T17:45:00.000Z,2026-12-02T17:50:00.000Z</Dimension>';
    const icon = (runs) => `<Dimension name="time" default="current">2026-12-01T13:00:00.000Z/2026-12-05T06:00:00.000Z/PT1H</Dimension><Dimension name="REFERENCE_TIME" default="${runs.at(-1)}">${runs.join(',')}</Dimension>`;
    const runs = ['2026-12-01T18:00:00.000Z', '2026-12-02T00:00:00.000Z'];
    it('plans 40 minutes of German radar, then ICON-EU hour by hour from the newest run', async () => {
      const p = await europePlan(rv, icon(runs), now);
      expect(p.live.map((x) => x.time)).toEqual(['2026-12-02T17:10:00Z', '2026-12-02T17:30:00Z', '2026-12-02T17:50:00Z']);
      expect(p.live[2].q).toBe('l=b&t=2026-12-02T17:50:00Z');
      expect(p.made).toBe('2026-12-02T00:00:00Z');
      expect(p.future[0]).toEqual({ time: '2026-12-02T19:00:00Z', q: 'l=f&t=2026-12-02T19:00:00Z&init=2026-12-02T00:00:00Z', soft: 6 });
      expect(p.future).toHaveLength(60);
      expect(p.future.at(-1).time).toBe('2026-12-05T06:00:00Z');
      expect((await europePlan(rv, icon(runs), Date.parse('2026-12-05T07:00:00Z'))).future).toEqual([]);
      expect(await europePlan(rv, icon(['soon']), now)).toMatchObject({ future: [], made: null });
      expect((await europePlan(rv, icon(['2026-12-02T01:00:00.000Z']), now)).future).toEqual([]);
      expect((await europePlan('<html>error</html>', icon(runs), now)).live).toEqual([]);
      expect(await europePlan('', '', now)).toEqual({ live: [], future: [], made: null });
    });
    it('falls back to the previous run while the newest is only half published', async () => {
      const probed = [];
      const half = async (init, time) => { probed.push([init, time]); return init !== '2026-12-02T00:00:00Z'; };
      const p = await europePlan(rv, icon(runs), now, half);
      expect(probed).toEqual([['2026-12-02T00:00:00Z', '2026-12-05T06:00:00Z'], ['2026-12-01T18:00:00Z', '2026-12-04T12:00:00Z']]);
      expect(p.made).toBe('2026-12-01T18:00:00Z');
      expect(p.future.every((f) => f.q.endsWith('init=2026-12-01T18:00:00Z') && Date.parse(f.time) <= Date.parse('2026-12-04T12:00:00Z'))).toBe(true);
      const none = await europePlan(rv, icon(runs), now, async () => false);
      expect(none).toMatchObject({ future: [], made: null });
      expect((await europePlan(rv, icon(runs), now, async () => { throw new Error('502'); })).future).toEqual([]);
    });
    it('never offers a run older than the picture route accepts', async () => {
      const old = ['2026-11-30T12:00:00.000Z', '2026-12-01T00:00:00.000Z'];
      expect(await europePlan(rv, icon(old), now)).toMatchObject({ future: [], made: null });
    });
    it('drops live pictures older than the picture route accepts', async () => {
      const p = await europePlan(rv, icon(runs), Date.parse('2026-12-02T21:00:00Z'));
      expect(p.live.map((x) => x.time)).toEqual(['2026-12-02T17:50:00Z']);
      expect((await europePlan(rv, icon(runs), Date.parse('2026-12-02T23:00:00Z'))).live).toEqual([]);
    });
    it('plans only frames the picture route accepts at the same time', async () => {
      for (const at of [now, Date.parse('2026-12-02T21:00:00Z'), Date.parse('2026-12-03T11:59:00Z')]) {
        const p = await europePlan(rv, icon(runs), at);
        for (const f of [...p.live, ...p.future]) expect(imageUrl({ src: 'eu', lat: '47.15', lon: '10.21', ...Object.fromEntries(new URLSearchParams(f.q)) }, at)).not.toBe(null);
      }
    });
  });
  it('reads the German radar and ICON-EU colours as strength', () => {
    expect(dbzOfDe(0x33, 0xff, 0xff)).toBeGreaterThan(MIN_DBZ);
    expect(dbzOfDe(0xfe, 0, 0)).toBeGreaterThan(dbzOfDe(0x4d, 0xb3, 0x1b));
    expect(dbzOfDe(0xfb, 0x00, 0xff)).toBe(-99);                                   // the composite's outline
    expect(dbzOfDe(0x7e, 0x7e, 0x7e)).toBe(-99);                                   // "no data" grey
    expect(dbzOfEuModel(0xc0, 0xc0, 0xc0)).toBeGreaterThan(MIN_DBZ);               // 0.1 to 2 mm in the hour
    expect(dbzOfEuModel(0xfe, 0, 0)).toBeGreaterThan(dbzOfEuModel(0xfe, 0xfe, 0x5b));
    expect(dbzOfEuModel(1, 2, 3)).toBe(-99);
  });
  it('plans Japan\'s pictures out to 15 hours', () => {
    const tag = (t) => new Date(t).toISOString().replace(/[-:TZ]|\.\d+/g, '');
    const n1 = Array.from({ length: 37 }, (_, k) => { const v = tag(Date.parse('2026-12-02T17:50:00Z') - k * 5 * 60e3); return { basetime: v, validtime: v }; });
    const n2 = Array.from({ length: 12 }, (_, k) => ({ basetime: '20261202175000', validtime: tag(Date.parse('2026-12-02T17:55:00Z') + k * 5 * 60e3) }));
    const imm = Array.from({ length: 6 }, (_, k) => ({ basetime: '20261202174000', member: 'immed', elements: ['rasrf'], validtime: tag(Date.parse('2026-12-02T18:40:00Z') + k * 3600e3) }));
    const full = Array.from({ length: 15 }, (_, k) => ({ basetime: '20261202170000', member: 'none', elements: ['rasrf'], validtime: tag(Date.parse('2026-12-02T18:00:00Z') + k * 3600e3) }));
    const p = japanPlan(n1, n2, [...imm, ...full], now);
    expect(p.live.map((f) => f.time)).toEqual(['2026-12-02T17:10:00Z', '2026-12-02T17:30:00Z', '2026-12-02T17:50:00Z']);
    const times = p.future.map((f) => Date.parse(f.time));
    expect(times.every((t, i) => !i || t > times[i - 1])).toBe(true);
    expect(p.future[0].q).toBe('k=n&b=20261202175000&v=20261202181500');
    expect(p.future.some((f) => f.q.startsWith('k=i'))).toBe(true);
    expect(p.future.at(-1)).toMatchObject({ time: '2026-12-03T08:00:00Z', soft: 5 });
    expect(japanPlan(null, null, null, now)).toEqual({ live: [], future: [], made: null });
    expect(japanPlan({ error: 1 }, 'x', { rows: [] }, now)).toEqual({ live: [], future: [], made: null });
    expect(p.made).toMatch(/^2026-12-0\dT\d\d:\d\d:00Z$/);
  });
  it('builds tile requests only for Japan\'s radar and the terrain', () => {
    const q = { src: 'jp', k: 'n', b: '20261202175000', v: '20261202181500', z: '8', x: '227', y: '94' };
    expect(tileUrl(q, now)).toBe('https://www.jma.go.jp/bosai/jmatile/data/nowc/20261202175000/none/20261202181500/surf/hrpns/8/227/94.png');
    expect(tileUrl({ ...q, k: 'x' }, now)).toContain('/rasrf/20261202175000/none/');
    expect(tileUrl({ ...q, k: 'i' }, now)).toContain('/rasrf/20261202175000/immed/');
    expect(tileUrl({ ...q, k: 'toString' }, now)).toBe(null);
    expect(tileUrl({ ...q, x: '75' }, now)).toBe(null);                        // the Atlantic
    expect(tileUrl({ ...q, z: '7' }, now)).toBe(null);
    expect(tileUrl({ ...q, b: '20261201175000' }, now)).toBe(null);            // too old
    expect(tileUrl({ ...q, b: '2026120217500/' }, now)).toBe(null);
    expect(tileUrl({ src: 'dem', z: '8', x: '40', y: '86' }, now)).toBe('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/8/40/86.png');
    expect(tileUrl({ src: 'dem', z: '8', x: '22', y: '72' }, now)).toContain('/8/22/72.png');
    expect(tileUrl({ src: 'dem', z: '8', x: '227', y: '94' }, now)).toContain('/8/227/94.png');
    expect(tileUrl({ src: 'dem', z: '8', x: '133', y: '91' }, now)).toContain('/8/133/91.png');   // the Alps
    expect(tileUrl({ src: 'dem', z: '8', x: '120', y: '91' }, now)).toBe(null);   // the Atlantic west of France
    expect(tileUrl({ src: 'dem', z: '8', x: '133', y: '70' }, now)).toBe(null);   // Scandinavia: no terrain relay outside the four regions
    expect(tileUrl({ src: 'dem', z: '12', x: '40', y: '86' }, now)).toBe(null);
    expect(tileUrl({ src: 'dem', z: '8', x: '256', y: '2' }, now)).toBe(null);
  });
  it('finds the mountain\'s own third hours for the slider labels', () => {
    expect(onThirdHour('2026-12-02T18:00:00Z', 'America/Denver')).toBe(false);   // 11:00 there
    expect(onThirdHour('2026-12-02T19:00:00Z', 'America/Denver')).toBe(true);    // noon in Denver
    expect(onThirdHour('2026-12-02T18:00:00Z', 'UTC')).toBe(true);
    expect(onThirdHour('2026-12-02T19:00:00Z', 'UTC')).toBe(false);
    expect(onThirdHour('2026-12-02T15:00:00Z', 'Asia/Tokyo')).toBe(true);        // midnight in Tokyo
    expect(onThirdHour('2026-12-02T19:30:00Z', 'America/Denver')).toBe(false);
    expect(onThirdHour('2026-12-02T15:00:00Z', 'UTC', 12)).toBe(false);
    expect(onThirdHour('2026-12-02T12:00:00Z', 'UTC', 12)).toBe(true);
    expect(onThirdHour('2026-12-02T11:00:00Z', 'Europe/Zurich', 12)).toBe(true);   // noon in Zurich
  });
  it('leaves out an hour label that would sit on "Now" (Zermatt: hourly frames right after it)', () => {
    const now = { pos: 4.3, label: 'Now', now: true };
    expect(fitTicks([now, { pos: 8.7, label: '12 PM' }, { pos: 21.7, label: '3 PM' }, { pos: 34.8, label: '6 PM' }]).map((k) => k.label)).toEqual(['Now', '3 PM', '6 PM']);
    // labels apart keep their places, every third hour of a long card included
    const spread = [{ pos: 10, label: 'Now', now: true }, { pos: 30, label: '12 PM' }, { pos: 41.5, label: '3 PM' }, { pos: 53, label: '6 PM' }];
    expect(fitTicks(spread)).toEqual(spread);
    // two hour labels on top of each other: the first stays
    expect(fitTicks([now, { pos: 40, label: '12 PM' }, { pos: 44, label: '3 PM' }, { pos: 60, label: '6 PM' }]).map((k) => k.label)).toEqual(['Now', '12 PM', '6 PM']);
    expect(fitTicks([])).toEqual([]);
  });
  it('answers 400 to a place with no radar', async () => {
    expect((await radarResponse(new URL('https://x/api/radar?src=zz'))).status).toBe(400);
    expect((await radarResponse(new URL('https://x/api/radar/tile?src=jp&z=8&x=1&y=1'))).status).toBe(400);
  });
});

group('radar server', () => {
  const now = Date.parse('2026-11-30T23:56:00Z'), ok = { l: 'b', lat: '44.53', lon: '-72.78', t: '2026-11-30T23:50:00Z' };
  it('builds the picture request for a mountain', () => {
    const u = imageUrl(ok, now);
    expect(u).toContain('layers=conus_bref_qcd');
    expect(u).toContain('styles=&');
    expect(u).toContain(`width=${SIZE}&height=${SIZE}`);
    expect(u).toContain('time=2026-11-30T23:50:00Z');
    expect(imageUrl({ ...ok, l: 't' }, now)).toContain('layers=conus_pcpn_typ');
    expect(imageUrl({ ...ok, lat: '44.5312345' }, now)).toBe(u);   // rounded: one cache entry per mountain
  });
  it('refuses anything else', () => {
    expect(imageUrl({ ...ok, l: 'x' }, now)).toBe(null);
    expect(imageUrl({ ...ok, lat: '46.0', lon: '7.7' }, now)).toBe(null);            // Zermatt
    expect(imageUrl({ ...ok, t: '2026-11-30T23:51:00Z' }, now)).toBe(null);          // not a 10-minute mark
    expect(imageUrl({ ...ok, t: '2026-11-30T12:00:00Z' }, now)).toBe(null);          // too old
    expect(imageUrl({ ...ok, t: '2026-12-01T12:00:00Z' }, now)).toBe(null);          // in the future
    expect(imageUrl({ ...ok, t: '2026-11-30T23:50:00Z&layers=other' }, now)).toBe(null);
    expect(imageUrl({ ...ok, lat: 'abc' }, now)).toBe(null);
  });
  it('builds a forecast picture request only for a real hour of a recent model run', () => {
    const f = { l: 'f', lat: '44.53', lon: '-72.78', m: '0180', init: '2026-11-30T22:00:00Z' };
    const u = imageUrl(f, now);
    expect(u).toContain('mesonet.agron.iastate.edu');
    expect(u).toContain('layers=refd_0180&');
    expect(u).toContain('run=2026-11-30T22:00:00Z');
    expect(imageUrl({ ...f, m: '0195' }, now)).toContain('refd_0195');
    expect(imageUrl({ ...f, m: '0190' }, now)).toBe(null);                          // not a quarter hour
    expect(imageUrl({ ...f, m: '1140' }, now)).toBe(null);                          // past the end of the run
    expect(imageUrl({ ...f, m: '180' }, now)).toBe(null);
    expect(imageUrl({ ...f, m: '0180&layers=x' }, now)).toBe(null);
    expect(imageUrl({ ...f, init: '2026-11-30T22:30:00Z' }, now)).toBe(null);       // runs start on the hour
    expect(imageUrl({ ...f, init: '2026-11-30T02:00:00Z' }, now)).toBe(null);       // too old
    expect(imageUrl({ ...f, init: '2026-12-01T02:00:00Z' }, now)).toBe(null);       // not run yet
    expect(imageUrl({ ...f, lat: '46.0', lon: '7.7' }, now)).toBe(null);            // Zermatt
  });
  it('builds the terrain picture request for the same square', () => {
    const u = imageUrl({ l: 'g', lat: '44.53', lon: '-72.78' }, now);
    expect(u).toContain('basemap.nationalmap.gov');
    expect(u).toContain('USGSShadedReliefOnly');
    expect(imageUrl({ l: 'g', lat: '46.0', lon: '7.7' }, now)).toBe(null);
    expect(imageUrl({ l: 'g', lat: 'x', lon: '7.7' }, now)).toBe(null);
  });
  it('finds the newest time in the service list', () => {
    expect(latestTime('<Dimension name="time" units="ISO8601"/>\n  <Extent name="time" default="x" nearestValue="1">2026-11-30T21:58:05.000Z,2026-11-30T23:55:56.000Z</Extent>')).toBe('2026-11-30T23:55:56.000Z');
    expect(latestTime('<Dimension name="time" units="ISO8601">2026-11-30T21:58:05.000Z</Dimension>')).toBe('2026-11-30T21:58:05.000Z');
    expect(latestTime('<html>error</html>')).toBe(null);
  });
  it('answers 400 to a bad picture request without calling the service', async () => {
    const res = await radarResponse(new URL('https://x/api/radar/img?l=b&lat=1&lon=2&t=now'));
    expect(res.status).toBe(400);
  });
  it('asks the network budget before fetching a picture the cache lacks, and answers 429 once it is used up', async () => {
    const fetched = [];
    vi.stubGlobal('fetch', async (u) => { fetched.push(u); return new Response('jpg', { headers: { 'content-type': 'image/jpeg' } }); });
    try {
      const url = new URL('https://x/api/radar/img?l=g&lat=44.53&lon=-72.78');
      const refused = await radarResponse(url, { allow: async () => false });
      expect(refused.status).toBe(429);
      expect(fetched).toEqual([]);
      const ok = await radarResponse(url, { allow: async () => true });
      expect(ok.status).toBe(200);
      expect(fetched).toHaveLength(1);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

group('which model run the server shows (#268)', () => {
  afterEach(() => vi.unstubAllGlobals());
  const now = Date.parse('2026-12-01T20:22:00Z');
  const service = (held) => async (m) => held(+m);   // the run the picture service holds for each minute
  it('takes the newest run once its pictures reach the end of the 12 hours', async () => {
    const r = await pickRun(service(() => '2026-12-01T19:00:00Z'), now);
    expect(r.init).toBe('2026-12-01T19:00:00Z');
    expect(r.frames).toHaveLength(48);
    expect(r.frames[0].m).toBe('0090');
    expect(r.frames.at(-1).m).toBe('0795');
  });
  it('keeps the older run while the newest is still arriving, never a mix', async () => {
    const r = await pickRun(service((m) => (m <= 300 ? '2026-12-01T19:00:00Z' : '2026-12-01T18:00:00Z')), now);
    expect(r.init).toBe('2026-12-01T18:00:00Z');
    expect(r.frames[0].m).toBe('0150');
    expect(r.frames.at(-1).m).toBe('0855');
  });
  it('falls back to the run of the 18-hour picture, and to nothing for a run too old', async () => {
    const seen = [];
    const r = await pickRun(async (m) => { seen.push(m); if (m === '0000') throw new Error('down'); return '2026-12-01T17:00:00Z'; }, now);
    expect(seen.at(-1)).toBe('1080');
    expect(r.init).toBe('2026-12-01T17:00:00Z');
    expect(await pickRun(service(() => '2026-11-30T20:00:00Z'), now)).toBe(null);
    expect(await pickRun(service(() => 'nonsense'), now)).toBe(null);
  });
  it('asks again when the service leaves a picture hanging, and takes the first answer', async () => {
    vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
    try {
      const asked = [], stopped = [], png = () => new Response(new Uint8Array([137, 80]), { headers: { 'content-type': 'image/jpeg' } });
      vi.stubGlobal('fetch', (url, o) => {
        const n = asked.push(String(url));
        if (n > 1) return Promise.resolve(png());
        return new Promise((_, no) => { o.signal.addEventListener('abort', () => { stopped.push(n); no(o.signal.reason); }); });
      });
      const q = new URL('https://x/api/radar/img?l=g&lat=44.53&lon=-72.78'), answer = radarResponse(q);
      await vi.advanceTimersByTimeAsync(2400); expect(asked).toHaveLength(1);
      await vi.advanceTimersByTimeAsync(200);
      expect((await answer).status).toBe(200);
      expect(asked).toHaveLength(2); expect(asked[1]).toBe(asked[0]);
      expect(stopped).toEqual([1]);   // the one left hanging is let go
      expect((await radarResponse(q)).status).toBe(200);
      await vi.advanceTimersByTimeAsync(5000);
      expect(asked).toHaveLength(3);   // answered at once: asked once
    } finally { vi.useRealTimers(); }
  });
  it('refuses a forecast picture once the service holds another run for that minute', async () => {
    const asked = [], hour = (k) => new Date(Math.floor(Date.now() / 3600e3) * 3600e3 - k * 3600e3).toISOString().replace(/\.\d+Z$/, 'Z');
    const init = hour(2), newer = hour(1);
    vi.stubGlobal('fetch', async (url) => {
      asked.push(String(url));
      if (String(url).endsWith('.json')) return new Response(JSON.stringify({ model_init_utc: newer }), { headers: { 'content-type': 'application/json' } });
      return new Response(new Uint8Array([137, 80]), { headers: { 'content-type': 'image/png' } });
    });
    const q = (run) => new URL(`https://x/api/radar/img?l=f&lat=44.53&lon=-72.78&m=0180&init=${run}`);
    const other = await radarResponse(q(init));
    expect(other.status).toBe(502);
    expect(asked.some((u) => u.includes('refd.cgi'))).toBe(false);          // the picture itself was never asked for
    vi.stubGlobal('fetch', async (url) => String(url).endsWith('.json')
      ? new Response(JSON.stringify({ model_init_utc: init }), { headers: { 'content-type': 'application/json' } })
      : new Response(new Uint8Array([137, 80]), { headers: { 'content-type': 'image/png' } }));
    expect((await radarResponse(q(init))).status).toBe(200);
  });
});
