// Saved days stay on their runs when a mountain's map is rebuilt with another frame (#1175, src/frames.js).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { Geo, lineLength, nearestOnLine, pointAlong } from '../src/geo.js';
import { Tracker, computeStats } from '../src/tracker.js';
import { trackParts } from '../src/daypic.js';
import { dayTrack, daySession } from '../src/dayfiles.js';
import { healthDay } from '../src/sendday.js';
import { FRAMES, dayGeo, dayHere, frameChange, frameWarning, routeHere, sameFrame, trackHere, withFrame } from '../src/frames.js';

const FX = JSON.parse(readFileSync('tests/fixtures/frames.json', 'utf8'));
const mapOf = (r) => ({ resort: { ...r, trails: r.trails.map((x) => ({ ...x, d: 1 })) }, geo: new Geo(r, new Uint16Array(r.grid.nx * r.grid.ny)) });
const B = FX.belvedere, now = mapOf(B.now), was = { geo: new Geo(B.was, new Uint16Array(B.was.grid.nx * B.was.grid.ny)) };
const K = mapOf(FX.killington.now);
const BEFORE = Date.parse('2026-12-16T10:00Z'), BETWEEN = Date.parse('2026-12-20T10:00Z'), LATER = Date.parse('2027-01-20T10:00Z');

/** Skis runs of today's map with GPS noise, recorded on the map of `geo`. */
function recorded(geo, start, { runs = now.resort.trails.slice(0, 3), noise = 4, side = 0 } = {}) {
  const tr = new Tracker(geo, []);
  let t = start, k = 1;
  const rnd = () => { k = (k * 48271) % 2147483647; return (k / 2147483647 - 0.5) * 2 * noise; };
  for (const r of runs) {
    for (let d = 0, L = lineLength(r.pts); d < L; d += 9) {
      const [x, y] = pointAlong(r.pts, d), [lat, lon] = now.geo.toLatLon(x + rnd() + side, y + rnd() + side);
      tr.add({ lat, lon, acc: 5, z: 3000 - (t - start) / 1000, t }); t += 1000;
    }
    t += 120e3;
  }
  return { id: `s${start}`, resort: B.id, kind: 'solo', start, end: t, sim: false, active: false, routes: [], points: tr.points, stats: computeStats(tr.points) };
}
const off = (points) => points.reduce((n, p) => n + Math.min(...now.resort.trails.map((r) => nearestOnLine(r.pts, p[1], p[2]).d)), 0) / points.length;
const metres = ([la, lo], [la2, lo2]) => Math.hypot((la - la2) * 111320, (lo - lo2) * 111320 * Math.cos(la * Math.PI / 180));

describe('a day saved by version 1.2.2, which did not say which map it was recorded on', () => {
  it('at Killington, whose map never moved, is handed on untouched', () => {
    const day = structuredClone(FX.killington.day), copy = structuredClone(day);
    expect(day.frame).toBeUndefined();
    expect(dayHere(day, K)).toBe(day);
    expect(day).toEqual(copy);
    expect(dayGeo(day, K)).toBe(K.geo);
  });
  it('at Belvedere, from before the rebuild, lies on its runs again', () => {
    const day = recorded(was.geo, BEFORE), copy = structuredClone(day);
    expect(off(day.points)).toBeGreaterThan(100);
    const here = dayHere(day, now);
    expect(off(here.points)).toBeLessThan(6);
    expect(trackParts(here.points, here.stats, now.resort).length).toBeGreaterThan(0);
    expect(here.points.map(([t, , , z, st, gap]) => [t, z, st, gap])).toEqual(day.points.map(([t, , , z, st, gap]) => [t, z, st, gap]));
    expect(here.stats).toBe(day.stats);
    expect(day).toEqual(copy);          // what is saved is never rewritten
    expect(dayHere(day, now)).toBe(here);
  });
  it('keeps its distances and totals', () => {
    const day = recorded(was.geo, BEFORE), a = computeStats(day.points), b = computeStats(dayHere(day, now).points);
    expect(b.runCount).toBe(a.runCount);
    expect(b.skiDist).toBeCloseTo(a.skiDist, 0);
  });
  it('from the days when either map may have been on the phone: the one it fits', () => {
    for (const at of [BETWEEN, LATER]) {
      const old = recorded(was.geo, at), cur = recorded(now.geo, at);
      expect(off(dayHere(old, now).points)).toBeLessThan(6);
      expect(dayHere(cur, now)).toBe(cur);
    }
  });
  it('is left as it is when neither frame fits clearly better', () => {
    const lost = recorded(now.geo, BETWEEN, { side: 2500 });
    expect(dayHere(lost, now)).toBe(lost);
    const short = { ...lost, points: lost.points.slice(0, 3) };
    expect(dayHere(short, now)).toBe(short);
  });
  it('an imported day goes by the fit, not by the date it was skied', () => {
    const day = { ...recorded(now.geo, Date.parse('2026-02-01T10:00Z')), imported: true };
    expect(dayHere(day, now)).toBe(day);
  });
  it('a day of a mountain we have no map of is not touched', () => {
    const day = { ...recorded(was.geo, BEFORE), origin: { lat: 46, lon: 11 } };
    expect(dayHere(day, now)).toBe(day);
  });
});

describe('a day that says which map it was recorded on', () => {
  it('moves by that, whatever the date', () => {
    const day = { ...recorded(was.geo, LATER), frame: was.geo.p };
    expect(off(dayHere(day, now).points)).toBeLessThan(6);
    const cur = { ...recorded(now.geo, BEFORE), frame: now.geo.p };
    expect(dayHere(cur, now)).toBe(cur);
  });
  it('gives the same place on Earth in a GPX file and in Apple Health', () => {
    for (const day of [recorded(was.geo, BEFORE), { ...recorded(was.geo, LATER), frame: was.geo.p }]) {
      const g = dayGeo(day, now), i = day.points.length >> 1, want = was.geo.toLatLon(day.points[i][1], day.points[i][2]);
      expect(metres(g.toLatLon(day.points[i][1], day.points[i][2]), want)).toBeLessThan(0.1);
      const [, la, lo] = healthDay(day, g, 'ski').route[i];
      expect(metres([la, lo], want)).toBeLessThan(0.3);
      const at = [...dayTrack(day, g, 'x').matchAll(/<trkpt lat="([-\d.]+)" lon="([-\d.]+)"/g)][i];
      expect(metres([+at[1], +at[2]], want)).toBeLessThan(0.3);
    }
  });
  it('an imported day says it too', async () => {
    const points = Array.from({ length: 30 }, (_, i) => ({ t: LATER + i * 1000, lat: 46.48, lon: 11.78 + i * 1e-4, ele: 2000 - i, gap: 0 }));
    expect((await daySession({ points }, { id: B.id, geo: now.geo, lifts: [] })).frame).toBe(now.geo.p);
  });
});

describe('tracks and saved directions', () => {
  it('a track remembers its map in the phone\'s storage and is drawn in the right place', () => {
    const points = recorded(was.geo, LATER).points, kept = structuredClone(withFrame(points, was.geo));   // IndexedDB stores a structured clone
    expect(kept.frame).toEqual(was.geo.p);
    expect(off(trackHere(kept, B.id, now))).toBeLessThan(6);
    const old = recorded(was.geo, BEFORE).points;
    expect(off(trackHere(old, B.id, now))).toBeLessThan(6);
    const same = recorded(now.geo, LATER).points;
    expect(trackHere(same, B.id, now)).toBe(same);
  });
  it('a route, saved alone or with a day, is drawn in the right place', () => {
    const line = now.resort.trails[0].pts, [ox, oy] = was.geo.toLocal(...now.geo.toLatLon(0, 0)), moved = line.map((v, i) => Math.round(v + (i % 2 ? oy : ox)));
    const near = (pts) => Math.max(...pts.map((v, i) => Math.abs(v - line[i])));
    const r = { t: BEFORE, to: 'x', pts: moved, walk: [moved.slice(0, 4)], steps: [] };
    expect(near(moved)).toBeGreaterThan(400);
    for (const x of [r, { ...r, t: LATER }, JSON.parse(JSON.stringify({ ...r, t: LATER, frame: was.geo.p }))]) {
      const here = routeHere(x, B.id, now);
      expect(near(here.pts)).toBeLessThan(2);
      expect(near(here.walk[0])).toBeLessThan(2);
    }
    const day = { ...recorded(was.geo, LATER), frame: was.geo.p, routes: [r] };
    expect(near(dayHere(day, now).routes[0].pts)).toBeLessThan(2);
    expect(near(dayHere({ ...day, points: [] }, now).routes[0].pts)).toBeLessThan(2);   // directions only, no GPS yet
    const ok = { ...r, pts: line, t: LATER };
    expect(routeHere(ok, B.id, now)).toBe(ok);
  });
});

describe('the table of earlier frames', () => {
  it('has complete rows, oldest first', () => {
    for (const rows of Object.values(FRAMES)) {
      const at = rows.map((f) => Date.parse(f.until));
      expect(at.every(Number.isFinite)).toBe(true);
      expect(at).toEqual([...at].sort((a, b) => a - b));
      for (const f of rows) expect([f.lat0, f.lon0, f.xm, f.ym].every(Number.isFinite)).toBe(true);
    }
    expect(FRAMES.killington).toBeUndefined();
  });
});

describe('the warning when a live map is pushed', () => {
  it('says how far a changed frame moves saved days, with a row for the table that puts them right', () => {
    expect(frameChange(B.id, B.now, B.now, 0)).toBe(null);
    const c = frameChange(B.id, B.was, B.now, BETWEEN);
    expect(Math.round(c.metres)).toBe(658);
    expect(c.row).toContain(`'${B.id}'`);
    expect(frameWarning([{ id: B.id, ...c }])).toContain(`WARNING: THE FRAME OF 1 LIVE MAP CHANGED: ${B.id} (658 m)`);
    expect(frameWarning([{ id: B.id, ...c }])).toContain(c.row);
    const f = new Function(`return ({${c.row}})`)()[B.id][0];
    expect(Date.parse(f.until)).toBe(BETWEEN);
    expect(sameFrame(f, was.geo)).toBe(true);
    expect(sameFrame(f, now.geo)).toBe(false);
  });
  it('a map that only grew on the far side keeps its metres: no warning', () => {
    expect(frameChange(B.id, B.now, { ...B.now, grid: { ...B.now.grid, nx: B.now.grid.nx + 30 } }, 0)).toBe(null);
  });
  it('a map in another projection gets a row with all of the old one', () => {
    const turned = structuredClone(B.now);
    turned.proj.clon[2] += 2e-7;
    const f = new Function(`return ({${frameChange(B.id, turned, B.now, BETWEEN).row}})`)()[B.id][0];
    expect(f.clat).toEqual(turned.proj.clat);
  });
});
