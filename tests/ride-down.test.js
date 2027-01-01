import { describe, it, expect } from 'vitest';
import { Router } from '../src/routing.js';
import { Guide } from '../src/voice.js';

// #803: a skier who can ski down at their own level stays on snow unless riding a gondola down saves several minutes.
const net = (runLen) => {
  // base 0 at 1000 m, top 1 at 1400 m: a gondola that also carries people down, and a blue run from the top to the base
  const nodes = [[0, 0, 1000], [0, 2000, 1400]];
  const edges = [
    { a: 0, b: 1, k: 'l', r: 0, len: 2000, bi: true },
    { a: 1, b: 0, k: 'p', r: 0, len: runLen },
  ].map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
  return new Router({ trails: [{ id: 0, name: 'Talabfahrt', d: 1 }], lifts: [{ id: 0, name: 'Valley Gondola', kind: 'gondola', dur: 120 }], graph: { nodes, edges } });
};
const kinds = (r) => r.steps.map((s) => s.kind);
const down = (runLen, maxDiff) => net(runLen).route({ node: 1 }, { node: 0 }, { maxDiff, closed: new Set() });

describe('riding a lift down or skiing (#803)', () => {
  it('skis the run at their level when the ride down saves only a little', () => {
    const r = down(3000, 1);   // 375 s on snow against 270 s in the cabin with its wait
    expect(r.ok).toBe(true);
    expect(kinds(r)).toEqual(['ski']);
    expect(r.over).toEqual([]);
  });
  it('rides down when that saves more than five minutes', () => {
    const r = down(8000, 1);   // 1000 s on snow
    expect(kinds(r)).toEqual(['lift']);
    expect(r.steps[0].down).toBe(true);
  });
  it('a skier whose level the run is above keeps the ride down', () => {
    const r = down(3000, 0);
    expect(kinds(r)).toEqual(['lift']);
    expect(r.over).toEqual([]);
  });
  it('the voice says what to do at the bottom, not at the top, of a ride down', () => {
    const ride = down(8000, 1).steps[0], next = { kind: 'ski', name: 'Home Run', dist: 300 };
    const say = (s) => new Guide((m) => `${m} m`).update({ route: { steps: [{ ...s, dist: 100 }, next] }, name: 'Hut' }, 4).join(' ');
    expect(say(ride)).toMatch(/^At the bottom, .*Home Run/);
    expect(say({ ...ride, down: undefined })).toMatch(/^At the top, .*Home Run/);
  });
  it('a ride up is not marked as going down', () => {
    const r = net(3000).route({ node: 0 }, { node: 1 }, { maxDiff: 1, closed: new Set() });
    expect(kinds(r)).toEqual(['lift']);
    expect(r.steps[0].down).toBeUndefined();
  });
});
