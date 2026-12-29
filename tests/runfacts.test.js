import { describe, it, expect } from 'vitest';
import { loadResort } from './helpers.js';
import { runLine, runShape, runSun } from '../src/runfacts.js';
import { runCard } from '../src/runcard.js';

const { resort, geo } = loadResort('jay-peak'), elev = (x, y) => geo.elev(x, y);
const trail = (name) => resort.trails.find((t) => t.name === name);
const plane = (degrees, dir) => {   // a slope of one steepness facing `dir` degrees from north
  const k = Math.tan((degrees * Math.PI) / 180), a = (dir * Math.PI) / 180;
  return (x, y) => 2000 - k * (x * Math.sin(a) + y * Math.cos(a));
};
const facing = { W: 4000, H: 4000, zmax: 9000, date: '2027-01-15', tz: 'America/New_York', lat: 44.9, lon: -72.5 };
const hours = (sun) => sun.reduce((n, [a, b]) => n + b - a, 0) / 3600e3;

describe('run facts', () => {
  it('measures a known run: Haynes at Jay Peak, a steep black facing northeast', () => {
    const s = runShape(runLine(resort.trails, trail('Haynes'), elev).pts, elev);
    expect(s.len).toBeCloseTo(trail('Haynes').len, -1);
    expect(Math.abs(s.drop - (trail('Haynes').top - trail('Haynes').bot))).toBeLessThan(3);
    expect(s.avg).toBeCloseTo(22.5, 0);
    expect(s.steep).toBeCloseTo(27, 0);
    expect(s.faces).toBe(1);
  });
  it('finds a headwall and where it is, and does not take one bad height for one', () => {
    const wall = (x, y) => 1000 - 0.2 * y - (y > 400 ? 0.6 * Math.min(y - 400, 100) : 0);
    const s = runShape([50, 0, 50, 1000], wall);
    expect(s.steep).toBeCloseTo(38.7, 0);
    expect(s.steepAt).toBeGreaterThanOrEqual(400);
    expect(s.steepAt).toBeLessThanOrEqual(450);
    const spike = runShape([50, 0, 50, 1000], (x, y) => 1000 - 0.2 * y + Math.max(0, 5 - Math.abs(y - 500) / 2));
    expect(spike.steep).toBeLessThan(18);
  });
  it('says which way the ground faces, and nothing when there is no one direction', () => {
    expect(runShape([0, 0, 300, 0], plane(20, 90)).faces).toBe(2);
    expect(runShape([0, 0, 0, -300], plane(20, 180)).faces).toBe(4);
    expect(runShape([0, 0, 0, 300], plane(1, 0)).faces).toBe(null);
    expect(runShape([0, 1000, 2000, 1000], (x) => 1000 - Math.abs(x - 1000) * 0.4).faces).toBe(null);
    expect(runShape([0, 0, 0, 30], plane(20, 0))).toBe(null);
  });
  it('joins the pieces of a run in order, whichever one was tapped', () => {
    const down = (x, y) => 1000 - y;
    const T = [{ name: 'A', pts: [0, 0, 0, 100] }, { name: 'A', pts: [0, 110, 0, 300] }, { name: 'B', pts: [0, 100, 0, 110] }, { name: 'C', also: ['A'], pts: [0, 300, 0, 400] }, { name: 'A', hide: true, pts: [0, 400, 0, 900] }];
    for (const t of T.slice(0, 2)) expect(runLine(T, t, down)).toEqual({ pts: [0, 0, 0, 100, 0, 110, 0, 300, 0, 300, 0, 400], whole: true });
    const far = [...T, { name: 'A', pts: [900, 0, 900, 50] }];
    expect(runLine(far, far[0], down).whole).toBe(false);
    expect(runLine(T, { name: null, pts: [5, 0, 5, 80] }, down).pts).toEqual([5, 0, 5, 80]);
  });
  it('gives a south slope more winter sun than a north one, and a ridge takes sun away', () => {
    const line = [2000, 2000, 2000, 1600], south = runSun(line, { ...facing, elev: plane(25, 180) });
    expect(hours(south)).toBeGreaterThan(7);
    expect(hours(runSun([2000, 2000, 2000, 2400], { ...facing, elev: plane(30, 0) }))).toBeLessThan(1);
    const ridge = (x, y) => plane(25, 180)(x, y) + (x > 2600 && x < 2800 ? 600 : 0);
    const less = runSun(line, { ...facing, elev: ridge });
    expect(less[0][0]).toBeGreaterThan(south[0][0] + 3600e3);
    expect(less.at(-1)[1]).toBe(south.at(-1)[1]);
  });
  it('makes a card with every fact, and none for a stub', () => {
    const fmt = { dist: (m) => `${Math.round(m)} m`, height: (m) => `${Math.round(m)} m`, dur: (s) => `${s} s`, clock: (x) => String(x) };
    const place = { tz: 'America/New_York', lat: 44.9, lon: -72.5 };
    const html = runCard({ resort, geo, place, run: trail('Haynes'), fmt });
    expect(html).toContain('<dt>Steepest part</dt><dd>27°, 241 m from the top</dd>');
    expect(html).toContain('<dd>northeast</dd>');
    expect(html).toContain('does not change the rating');
    expect(runCard({ resort, geo, place, run: resort.trails.find((t) => t.len < 45 && !t.name), fmt })).toBe('');
  });
});
