// The gentler way round (off in the app: it only runs with the option "try"): when it may replace the way found first.
import { describe, it, expect } from 'vitest';
import { Router, isGentler } from '../src/routing.js';

// a way as route() returns it: `black` metres two levels above the limit, `expert` metres three above, `min` minutes
const way = ({ black = 0, expert = 0, min = 10, steps = [] }) => ({ ok: true, time: min * 60, hard: black + expert, h: [0, 0, black, expert], steps });
const step = (kind, dist, steepOn) => ({ kind, dist, ...(steepOn && { steepOn }) });

describe('when the gentler way replaces the one found first', () => {
  const now = way({ black: 200 });

  it('takes one with less hard ground, and never one with as much or with more of the hardest', () => {
    expect(isGentler(now, way({ black: 0 }))).toBe(true);
    expect(isGentler(now, way({ black: 200 }))).toBe(false);
    expect(isGentler(now, way({ expert: 50 }))).toBe(false);
    expect(isGentler(now, { ok: false })).toBe(false);
  });

  it('is at most 15 minutes longer', () => {
    expect(isGentler(now, way({ min: 25 }))).toBe(true);
    expect(isGentler(now, way({ min: 25.1 }))).toBe(false);
  });

  it('has at most 100 m more on foot, going up against a run included', () => {
    expect(isGentler(now, way({ steps: [step('walk', 60), step('offwalk', 40)] }))).toBe(true);
    expect(isGentler(now, way({ steps: [step('walk', 60), step('up', 40)] }))).toBe(true);
    expect(isGentler(now, way({ steps: [step('walk', 60), step('up', 41)] }))).toBe(false);
    expect(isGentler(now, way({ steps: [step('up', 448)] }))).toBe(false);
    expect(isGentler(way({ black: 200, steps: [step('up', 400)] }), way({ steps: [step('up', 448)] }))).toBe(true);
  });

  it('never has one more steep walk', () => {
    const steep = way({ steps: [step('walk', 50, 'path')] });
    expect(isGentler(now, steep)).toBe(false);
    expect(isGentler(way({ black: 200, steps: [step('walk', 50, 'link')] }), steep)).toBe(true);
  });

  it('takes over 5 minutes longer only to save 50 m of hard ground', () => {
    expect(isGentler(now, way({ black: 151, min: 15 }))).toBe(true);
    expect(isGentler(now, way({ black: 151, min: 15.1 }))).toBe(false);
    expect(isGentler(now, way({ black: 150, min: 15.1 }))).toBe(true);
  });

  it('takes over 10 minutes longer only when no hard ground is left', () => {
    expect(isGentler(now, way({ black: 20, min: 20 }))).toBe(true);
    expect(isGentler(now, way({ black: 20, min: 20.1 }))).toBe(false);
    expect(isGentler(now, way({ black: 0, min: 20.1 }))).toBe(true);
  });
});

describe('the gentler way in directions', () => {
  // top (0) to bottom (1): 600 m of black, or 4 km of blue
  const nodes = [[0, 0, 1300], [0, 600, 1100]];
  const edges = [{ a: 0, b: 1, k: 'p', r: 0, len: 600 }, { a: 0, b: 1, k: 'p', r: 1, len: 4000 }].map((e) => ({ ...e, pts: [0, 0, 0, 600] }));
  const router = new Router({ trails: [{ id: 0, name: 'Steep', d: 2 }, { id: 1, name: 'Round', d: 1 }], lifts: [], graph: { nodes, edges } });
  const names = (o) => router.route({ node: 0 }, { node: 1 }, { maxDiff: 0, closed: new Set(), ...o }).steps.map((s) => s.name);

  it('is off unless asked for', () => {
    expect(names({})).toEqual(['Steep']);
    expect(names({ try: true })).toEqual(['Round']);
  });

  it('changes nothing for a skier of that level', () => {
    expect(names({ try: true, maxDiff: 2 })).toEqual(names({ maxDiff: 2 }));
  });
});
