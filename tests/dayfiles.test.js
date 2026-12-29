// Ski days from other apps' GPX files and our own exports (#1024, src/dayfiles.js). tests/fixtures/days/watch.gpx is a made-up
// day at Jay Peak in the shape a watch exports (a point every 5 s, a heart rate per point): two laps of a lift and a run.
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadResort } from './helpers.js';
import { pointAlong, lineLength } from '../src/geo.js';
import { Tracker, computeStats } from '../src/tracker.js';
import { GPX_HEAD, GPX_TAIL, alreadySaved, daySession, dayTrack, flatGeo, nearPlaces, parseGpx, shareInside, splitDays } from '../src/dayfiles.js';
import { createDayFiles } from '../src/dayfilesui.js';

const { resort, geo } = loadResort(), map = { id: 'jay-peak', geo, lifts: resort.lifts };
const PLACES = JSON.parse(readFileSync('public/data/index.json', 'utf8')).map((r) => ({ ...r, available: true }));
const WATCH = readFileSync('tests/fixtures/days/watch.gpx', 'utf8');
const T0 = Date.UTC(2026, 11, 20, 15, 0, 0);
const wrap = (inner) => `<?xml version="1.0"?><gpx version="1.1"><trk><name>x</name><trkseg>${inner}</trkseg></trk></gpx>`;
const pt = (i, extra = '') => `<trkpt lat="${44.9 + i * 1e-4}" lon="-72.5"><ele>${900 - i}</ele><time>${new Date(T0 + i * 5000).toISOString()}</time>${extra}</trkpt>`;
const many = (n, f = pt) => Array.from({ length: n }, (_, i) => f(i)).join('');
const codeOf = (p) => Promise.resolve().then(p).then(() => 'none', (e) => e.code || String(e));

/** A day recorded by our own tracker: `laps` of a lift and a run at one fix a second, with the barometer's heights. */
function recorded(laps = 2, start = T0) {
  const tr = new Tracker(geo, resort.lifts), lift = resort.lifts[1].pts, run = resort.trails[3].pts;
  let t = start;
  const go = (pts, speed) => { for (let d = 0, L = lineLength(pts); d < L; d += speed) { const [x, y] = pointAlong(pts, d), [lat, lon] = geo.toLatLon(x, y); tr.add({ lat, lon, acc: 5, alt: NaN, z: geo.elev(x, y) + 3 * Math.sin(t / 9e4), steady: true, t }); t += 1000; } };
  for (let i = 0; i < laps; i++) { go(lift, 5); go(run, 11); t += 120e3; }
  return { id: `s${start}`, resort: 'jay-peak', kind: 'group', group: 'ABC234', start, end: t, sim: false, active: false, routes: [], points: tr.points, stats: computeStats(tr.points) };
}
const again = async (text, m = map) => daySession(splitDays(await parseGpx(text))[0], m);
const file = (...tracks) => GPX_HEAD + tracks.join('') + GPX_TAIL;

describe('a file from another app', () => {
  it('becomes a day with runs, lifts and stats from our own tracker', async () => {
    const [day, ...more] = splitDays(await parseGpx(WATCH));
    expect(more).toEqual([]);
    expect(nearPlaces(day.points, PLACES)[0]).toBe('jay-peak');
    expect(shareInside(day.points, geo)).toBeGreaterThan(0.99);
    const s = await daySession(day, map);
    expect(s).toMatchObject({ resort: 'jay-peak', imported: true, active: false, sim: false, id: `i${s.start}` });
    expect(s.stats.liftCount).toBe(2);
    expect(s.stats.runCount).toBe(2);
    expect(s.stats.vert).toBeGreaterThan(2 * 400);
    expect(s.stats.vert).toBeLessThan(2 * 500);
  });
  it('is still understood with a point only every 20 seconds', async () => {
    let i = 0;
    const sparse = WATCH.replace(/<trkpt[\s\S]*?<\/trkpt>/g, (m) => (i++ % 4 ? '' : m));
    const s = await again(sparse);
    expect(s.stats.liftCount).toBe(2);
    expect(s.stats.runCount).toBe(2);
  });
  it('is cut into days at a long pause, and one track per run stays one day', async () => {
    const at = (h) => many(6, (i) => pt(i).replace(/<time>.*<\/time>/, `<time>${new Date(T0 + h * 3600e3 + i * 5000).toISOString()}</time>`));
    const trk = (h) => `<trk><trkseg>${at(h)}</trkseg></trk>`;
    const days = splitDays(await parseGpx(`<gpx>${trk(24)}${trk(0)}${trk(1)}${trk(1)}</gpx>`));
    expect(days.map((d) => d.points.length)).toEqual([12, 6]);
    expect(days[0].points[0].t).toBe(T0);
  });
  it('reads times without a zone as UTC, prefixes, quotes and a name with symbols as plain text', async () => {
    const [tr] = await parseGpx(`<g:gpx xmlns:g="x" note="a > b"><!-- <trk> --><g:trk><g:name><![CDATA[<img src=x onerror=alert(1)>]]> &amp; &#x41;&bad;</g:name><g:trkseg><g:trkpt lat='44.9' lon='-72.5'><g:time>2026-12-20T15:00:00</g:time></g:trkpt></g:trkseg></g:trk></g:gpx>`);
    expect(tr.name).toBe('<img src=x onerror=alert(1)> & A&bad;');
    expect(tr.points).toEqual([{ lat: 44.9, lon: -72.5, ele: NaN, t: T0, st: 0, gap: 0 }]);
  });
  it('without heights: our own ground gives them on a map, and without a map the day says they are missing', async () => {
    const flat = WATCH.replace(/<ele>.*?<\/ele>/g, '');
    expect((await again(flat)).stats.vert).toBeCloseTo((await again(WATCH)).stats.vert, 3);
    const s = await again(flat, null);
    expect(s).toMatchObject({ noHeights: true, resort: 'elsewhere' });
    expect(s.stats.vert).toBe(0);
  });
  it('fills a few missing heights from those around them instead of dropping to zero', async () => {
    let i = 0;
    const holes = WATCH.replace(/<ele>.*?<\/ele>/g, (m) => (i++ % 3 ? '' : m));
    const s = await again(holes, null);
    expect(Math.min(...s.points.map((p) => p[3]))).toBeGreaterThan(500);
    expect(s.stats.vert).toBeLessThan(2 * 520);
  });
  it('at a mountain we have not built is saved with its track and stats, and no map', async () => {
    const s = await again(WATCH, null);
    expect(s.origin).toBeTruthy();
    expect(s.stats.runCount).toBe(2);
    expect(nearPlaces([{ lat: 10, lon: 10 }], PLACES)).toEqual([]);
  });
});

describe('limits and odd points', () => {
  it('refuses an over-long tag, but not a long first tag, and keeps pausing on heavy tags', async () => {
    expect(await codeOf(() => parseGpx(wrap(many(9) + `<trkpt x="${'a'.repeat(1100)}" lat="1" lon="1"/>`)))).toBe('broken');
    expect((await parseGpx(wrap(many(9)).replace('<gpx', `<gpx note="${'a'.repeat(3000)}"`)))[0].points.length).toBe(9);
    // a long tag we never read does not matter
    expect((await parseGpx(wrap(many(9)).replace('<trk>', `<metadata><link href="https://example.com/${'a'.repeat(5000)}"/></metadata><trk>`)))[0].points.length).toBe(9);
    const text = wrap(many(3000, () => `<trkpt ${'a'.repeat(980)}/>`));
    let longest = 0, last = performance.now();
    const timer = setInterval(() => { const n = performance.now(); longest = Math.max(longest, n - last); last = n; }, 1);
    await parseGpx(text);
    clearInterval(timer);
    expect(longest).toBeLessThan(500);
  });
  it('drops points at exactly 0,0 and measures a day without a map from its middle', async () => {
    const zero = WATCH.replace(/<trkpt lat="[^"]*" lon="[^"]*">/, '<trkpt lat="0" lon="0.000">'), s = await again(zero, null), clean = await again(WATCH, null);
    expect(s.origin.lat).toBeCloseTo(44.93, 1);
    expect(s.points.length).toBe(clean.points.length - 1);
    expect(s.stats.runCount).toBe(clean.stats.runCount);
    expect(Math.abs(s.stats.vert / clean.stats.vert - 1)).toBeLessThan(0.01);
    // a first point far away (not 0,0) does not become the place everything is measured from
    const far = await again(WATCH.replace(/<trkpt lat="[^"]*" lon="[^"]*">/, '<trkpt lat="1" lon="1">'), null);
    expect(far.origin).toEqual(clean.origin);
  });
  it('refuses a file with too many days', () => {
    const days = (n) => [{ name: '', day: null, points: Array.from({ length: n * 5 }, (_, i) => ({ lat: 1, lon: 1, ele: 1, st: 0, gap: 0, t: T0 - Math.floor(i / 5) * 864e5 + (i % 5) * 1000 })) }];
    expect(splitDays(days(400)).length).toBe(400);
    expect(() => splitDays(days(401))).toThrow('days');
  });
});

describe('a file we cannot use says why', () => {
  const cases = {
    notgpx: ['', 'hello', '{"a":1}', '<html><body></body></html>', '<!DOCTYPE html><html></html>', '<kml></kml>', 'PK\u0003\u0004 <x', `<gpx ${'a'.repeat(30000)}`],
    unsafe: ['<!DOCTYPE gpx [<!ENTITY a "aaaa">]><gpx></gpx>', '<gpx><!ENTITY a SYSTEM "file:///etc/passwd"></gpx>'],
    broken: [WATCH.slice(0, WATCH.length / 2), '<gpx><trk></gpx></trk>', `<gpx><trk ${'a'.repeat(30000)}`, `<gpx>${'<a>'.repeat(100)}`, '<gpx><!-- '],
    empty: ['<gpx></gpx>', wrap(pt(0)), wrap(many(20, () => '<trkpt lat="x" lon="999"/>'))],
    notime: [wrap(many(20, (i) => pt(i).replace(/<time>.*<\/time>/, ''))), wrap(many(20, (i) => pt(i).replace(/<time>.*<\/time>/, '<time>soon</time>')))],
  };
  for (const [code, texts] of Object.entries(cases)) for (const text of texts) {
    it(`${code}: ${JSON.stringify(text.slice(0, 40))}`, async () => { expect(await codeOf(async () => splitDays(await parseGpx(text)))).toBe(code); });
  }
  it('points: more than the limit', async () => { expect(await codeOf(() => parseGpx(wrap(many(30)), { maxPoints: 29 }))).toBe('points'); });
  it('reads a very large file without blocking for long', async () => {
    const text = wrap(many(60000));
    let longest = 0, last = performance.now();
    const timer = setInterval(() => { const n = performance.now(); longest = Math.max(longest, n - last); last = n; }, 1);
    const [tr] = await parseGpx(text);
    clearInterval(timer);
    expect(tr.points.length).toBe(60000);
    expect(longest).toBeLessThan(500);
  });
});

describe('our own export', () => {
  it('gives the same totals when it is imported on another phone', async () => {
    const s = recorded(), text = file(dayTrack(s, geo, 'Jay Peak')), back = await again(text);
    expect(s.stats.runCount).toBe(2);
    expect(back.id).toBe(s.id);
    expect(back.points.length).toBe(s.points.length);
    expect(back.points.map((p) => [p[0], p[4], p[5]])).toEqual(s.points.map((p) => [p[0], p[4], p[5]]));
    for (const k of ['runCount', 'liftCount', 'skiTime', 'liftTime', 'duration']) expect(back.stats[k], k).toBe(s.stats[k]);
    for (const k of ['vert', 'liftVert', 'skiDist', 'liftDist', 'topSpeed', 'avgSpeed']) expect(Math.abs(back.stats[k] / s.stats[k] - 1), k).toBeLessThan(0.001);
    expect(text).not.toContain('ABC234');   // never the group's code
  });
  it('keeps two sessions of one day apart, and marks a simulated day', async () => {
    const a = recorded(1), b = { ...recorded(1, T0 + 2 * 3600e3), sim: true };
    const days = splitDays(await parseGpx(file(dayTrack(a, geo, 'A & <B>'), dayTrack(b, geo, ''))));
    expect(days.map((d) => [d.own.id, d.own.sim, d.name])).toEqual([[a.id, false, 'A & <B>'], [b.id, true, '']]);
  });
  it('works for a day at a mountain without a map', async () => {
    const s = await again(WATCH, null), back = await again(file(dayTrack(s, flatGeo(s.origin), s.place)), null);
    expect(back.id).toBe(s.id);
    expect(back.stats.runCount).toBe(s.stats.runCount);
    expect(Math.abs(back.stats.vert / s.stats.vert - 1)).toBeLessThan(0.001);
  });
});

describe('the same day is not added twice', () => {
  it('by our own id, or by time when another app recorded the same day', async () => {
    const s = recorded(), [own] = splitDays(await parseGpx(file(dayTrack(s, geo, '')))), [watch] = splitDays(await parseGpx(WATCH));
    expect(alreadySaved([s], own)).toBe(true);
    expect(alreadySaved([{ id: s.id, points: [] }], own)).toBe(true);
    expect(alreadySaved([s], watch)).toBe(true);
    expect(alreadySaved([await daySession(watch, map)], watch)).toBe(true);
    expect(alreadySaved([], watch)).toBe(false);
    // a few seconds of our own recording never keep out a whole day; a saved day over half of it does
    const n = watch.points.length, part = (from, to) => [{ id: 's1', points: watch.points.slice(from, to).map((p) => [p.t]) }];
    expect(alreadySaved(part(10, 13), watch)).toBe(false);
    expect(alreadySaved(part(0, Math.floor(n * 0.4)), watch)).toBe(false);
    expect(alreadySaved(part(0, Math.ceil(n * 0.6)), watch)).toBe(true);
    // our own day saved in two parts counts together, time covered twice counts once
    const share = (from, to) => part(Math.floor(n * from), Math.floor(n * to));
    expect(alreadySaved([...share(0.52, 0.97), ...share(0, 0.45)], watch)).toBe(true);
    expect(alreadySaved([...share(0, 0.4), ...share(0.05, 0.35), ...share(0.1, 0.4)], watch)).toBe(false);
    expect(alreadySaved([...share(0, 0.45), { ...share(0.5, 0.95)[0], sim: true }], watch)).toBe(false);
    expect(alreadySaved([recorded(2, T0 + 5 * 3600e3)], watch)).toBe(false);
    expect(alreadySaved([{ ...s, id: 's1', sim: true }], watch)).toBe(false);
  });
  it('a longer file with the same start is refused and leaves the saved day exactly as it was', async () => {
    const [watch] = splitDays(await parseGpx(WATCH));
    const short = await daySession({ ...watch, points: watch.points.slice(0, 120) }, map), before = structuredClone(short);
    const store = new Map([[short.id, short]]), put = vi.fn(async (s) => { store.set(s.id, s); }), input = {}, toasts = [];
    vi.stubGlobal('document', { body: { append() {} }, querySelector: () => null, createElement: () => Object.assign(input, { remove() {}, click() {}, addEventListener: (_, f) => { input.change = f; } }) });
    try {
      const ui = createDayFiles({ sessions: { list: async () => [...store.values()], get: async (id) => store.get(id), put }, places: () => PLACES, here: () => ({ id: 'jay-peak', geo, resort }), saved: async () => {}, redraw() {}, toast: (m) => toasts.push(m), fmtDate: String });
      ui.act('days-import', {});
      input.files = [{ name: 'long.gpx', size: WATCH.length, text: async () => WATCH }];
      input.change();
      await vi.waitFor(() => expect(toasts.length).toBe(1), 5000);
      expect(toasts[0]).toContain('A shorter version of this day is already saved.');
      expect(ui.card(true)).toContain('Delete it first');
    } finally { vi.unstubAllGlobals(); }
    expect(put).not.toHaveBeenCalled();
    expect([...store.values()]).toEqual([before]);
  });
});
