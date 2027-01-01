import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { Geo } from '../src/geo.js';
import { simplify, packLine, hull, watchMap, runHeading, liftHeading, groundHeading, turnBetween, WayUp, dayProfile } from '../src/watchmap.js';

const dir = new URL('../public/data/jay-peak/', import.meta.url);
const resort = JSON.parse(readFileSync(new URL('resort.json', dir)));
const raw = readFileSync(new URL('terrain.bin', dir));
const geo = new Geo(resort, new Uint16Array(raw.buffer, raw.byteOffset, raw.length / 2));
const unpack = (p) => { const o = []; let x = 0, y = 0; for (let i = 0; i < p.length; i += 2) { x += p[i]; y += p[i + 1]; o.push([x, y]); } return o; };

describe('watch map: the small map', () => {
  it('drops points that do not show and keeps the corners', () => {
    expect(simplify([0, 0, 50, 1, 100, 0, 100, 100])).toEqual([0, 0, 100, 0, 100, 100]);
  });
  it('packs a line as steps and back', () => {
    expect(packLine([10.2, 20, 15, 18.9, 15.1, 19])).toEqual([10, 20, 5, -1]);
    expect(unpack([10, 20, 5, -1])).toEqual([[10, 20], [15, 19]]);
  });
  it('outlines a set of points', () => {
    expect(hull([[0, 0], [5, 5], [10, 0], [10, 10], [0, 10], [5, 2]])).toEqual([0, 0, 10, 0, 10, 10, 0, 10]);
  });
  it('holds every shown run and lift of a real mountain, close to where the app draws them, in a small file', () => {
    const m = watchMap(resort, geo);
    expect(m.runs.length).toBe(resort.trails.filter((t) => !t.hide && t.pts.length >= 4).length);
    expect(m.lifts.length).toBe(resort.lifts.filter((t) => !t.hide && t.pts.length >= 4).length);
    for (const r of m.runs) {
      const t = resort.trails.find((x) => x.id === r.i), p = unpack(r.p);
      expect(Math.hypot(p[0][0] - t.pts[0], p[0][1] - t.pts[1])).toBeLessThan(1);
      expect(Math.hypot(p.at(-1)[0] - t.pts.at(-2), p.at(-1)[1] - t.pts.at(-1))).toBeLessThan(1);
    }
    expect(JSON.stringify(m).length).toBeLessThan(60000);
    expect(atob(m.shade.d).length).toBe(m.shade.w * m.shade.h * 2);
    expect(watchMap(resort, geo).id).toBe(m.id);
    expect(m.id).toMatch(/^jay-peak-[a-z0-9]+$/);
  });
});

describe('watch map: which way is up', () => {
  it('points downhill along every long run of a real mountain', () => {
    let wrong = 0, all = 0;
    for (const t of resort.trails) {
      if (t.hide || t.len < 400) continue;
      const k = 2 * Math.floor(t.pts.length / 6), x = t.pts[k], y = t.pts[k + 1], h = runHeading(t.pts, x, y);
      if (h == null) continue;
      all++;
      const a = (h * Math.PI) / 180;
      if (geo.elev(x + 150 * Math.sin(a), y + 150 * Math.cos(a)) > geo.elev(x, y) + 3) wrong++;
    }
    expect(all).toBeGreaterThan(20);
    expect(wrong / all).toBeLessThan(0.05);
  });
  it('follows the overall direction of a winding run, not each bend', () => {
    const zig = []; for (let i = 0; i <= 20; i++) zig.push(i % 2 ? 15 : -15, -i * 25);
    expect(Math.abs(turnBetween(180, runHeading(zig, 0, -200)))).toBeLessThan(12);
  });
  it('faces the way the lift is going, up or down', () => {
    expect(liftHeading([0, 0, 0, 500], false)).toBe(0);
    expect(liftHeading([0, 0, 0, 500], true)).toBe(180);
  });
  it('uses the ground beside a run, and nothing on the flat', () => {
    const east = { elev: (x) => x * 0.3 };
    expect(groundHeading(east, 0, 0)).toBeCloseTo(270);   // rises to the east: downhill is west
    expect(groundHeading({ elev: () => 7 }, 0, 0)).toBe(null);
  });
  it('turns smoothly, the short way round, and stays put on the flat', () => {
    const w = new WayUp(), flat = { elev: () => 0 }, me = { x: 0, y: 0 };
    const to = (d) => ({ pts: [0, 0, 500 * Math.sin((d * Math.PI) / 180), 500 * Math.cos((d * Math.PI) / 180)] });
    expect(w.update({ me, run: to(350), geo: flat, now: 1000 })).toBe(350);
    const a = w.update({ me, run: to(30), geo: flat, now: 3000 });
    expect(turnBetween(350, a)).toBeGreaterThan(10); expect(turnBetween(350, a)).toBeLessThan(35);
    let b = a; for (let i = 2; i < 12; i++) b = w.update({ me, run: to(30), geo: flat, now: 1000 + i * 2000 });
    expect(Math.abs(turnBetween(b, 30))).toBeLessThan(7);
    expect(w.update({ me, geo: flat, now: 40000 })).toBe(b);
    expect(w.update({ me: null, geo: flat, now: 42000 })).toBe(b);
  });
});

describe('watch map: the day as a mountain', () => {
  it('scales the heights, and gives nothing for a day with no hill', () => {
    const pts = Array.from({ length: 200 }, (_, i) => [i, 0, 0, 1000 + 300 * Math.abs(Math.sin(i / 20))]);
    const p = dayProfile(pts);
    expect(p.length).toBe(60); expect(Math.max(...p)).toBe(99); expect(Math.min(...p)).toBe(0);
    expect(dayProfile(pts.map((q) => [q[0], 0, 0, 5]))).toBe(null);
    expect(dayProfile([])).toBe(null);
  });
});
