// The picture of a day on the 3D map (#1094, src/daymap.js): which lines of the map are drawn as ridden. Taking the picture needs
// a browser with 3D graphics: checked by hand in headless Chrome.
import { readFileSync } from 'node:fs';
import { describe, it, expect } from 'vitest';
import { riddenLines } from '../src/daymap.js';

// Alpha (blue) straight down to y 500, where Bravo (black) goes on; Cross (green) runs across at y 800; a lift beside them
const resort = { areas: [], trails: [
  { id: 0, name: 'Alpha', d: 1, pts: [0, 1000, 0, 500] }, { id: 1, name: 'Bravo', d: 2, pts: [0, 0, 0, 500] },
  { id: 2, name: 'Cross', d: 0, pts: [-300, 800, 300, 800] }, { id: 3, name: 'Elsewhere', d: 3, pts: [200, 1000, 200, 0] },
], lifts: [{ id: 0, pts: [100, 0, 100, 1000] }] };
const track = (from, to, x = (i) => 6 * Math.sin(i)) => Array.from({ length: Math.round(Math.abs(to - from) / 15) + 1 }, (_, i) => [x(i), from + Math.sign(to - from) * i * 15, 0]);

describe('what was ridden, on the map\'s own lines', () => {
  it('follows the runs in the order skied, each in its own rating, without the wander of the GPS', () => {
    const lines = riddenLines([{ lift: false, pts: track(1000, 100) }], resort);
    expect(lines.map((l) => l.c)).toEqual([1, 2]);
    for (const [x] of lines.flatMap((l) => l.pts)) expect(Math.abs(x)).toBeLessThan(1e-6);
    expect(lines[0].pts[0][1]).toBeCloseTo(1000); expect(lines.at(-1).pts.at(-1)[1]).toBeCloseTo(100, 0);   // only as far as was skied
    expect(lines[1].pts[0]).toEqual(lines[0].pts.at(-1));       // one line, no gap
  });
  it('never marks a run that was only crossed, or one nobody was on', () => {
    const ratings = riddenLines([{ lift: false, pts: track(1000, 100) }], resort).map((l) => l.c);
    expect(ratings).not.toContain(0); expect(ratings).not.toContain(3);
  });
  it('keeps the track itself away from the runs, without a rating', () => {
    const lines = riddenLines([{ lift: false, pts: track(700, 300, () => -150) }], resort);
    expect(lines).toHaveLength(1);
    expect(lines[0]).toMatchObject({ lift: false, c: null });
    expect(lines[0].pts[0]).toEqual([-150, 700]);
  });
  it('draws the lift that was ridden, only as far as it was ridden', () => {
    const [l] = riddenLines([{ lift: true, pts: track(0, 600, (i) => 100 + Math.cos(i) * 8) }], resort);
    expect(l.lift).toBe(true);
    for (const [x] of l.pts) expect(x).toBeCloseTo(100);
    expect(l.pts.at(-1)[1]).toBeCloseTo(600, 0);
  });
  it('uses the piste colours where the resort does, and has nothing to draw for an empty day', () => {
    const eu = { ...resort, scheme: 'eu', trails: [{ ...resort.trails[0], c: 2 }] };
    expect(riddenLines([{ lift: false, pts: track(1000, 520) }], eu).map((l) => l.c)).toEqual([2]);
    expect(riddenLines([], resort)).toEqual([]);
  });
});

it('the picture carries every source of the 3D map', () => {
  const main = readFileSync('src/main.js', 'utf8'), credit = main.slice(main.indexOf('function mapCredit'), main.indexOf('function dayPictureData'));
  for (const s of ['src.map', 'src.landcover', 'src.terrain', 'src.surround', 'openstreetmap.org/copyright']) expect(credit).toContain(s);
  expect(main.slice(main.indexOf('function dayPictureData'), main.indexOf('const skiDayOf'))).toContain('mapCredit: mapCredit()');
});
