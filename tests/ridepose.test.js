// The rider's skiing or standing pose (#548, src/ridepose.js).
import { describe, it, expect } from 'vitest';
import { RidePose, POSE, sharedSpeed } from '../src/ridepose.js';

/** Feed fixes once a second: step(i) gives {x, y, acc, speed}. Returns the riding flag after each. */
const ride = (n, step, pose = new RidePose(), t0 = 0) =>
  Array.from({ length: n }, (_, i) => pose.update({ t: t0 + i * 1000, ...step(i) }).riding);

// a repeatable wobble of a few metres, like GPS drift around a standing skier
const wobble = (i, m) => [Math.sin(i * 2.3) * m, Math.cos(i * 1.7) * m];

describe('rider pose', () => {
  it('standing with GPS drift and no phone speed stays standing', () => {
    const r = ride(60, (i) => { const [x, y] = wobble(i, 4); return { x, y, acc: 10, speed: null }; });
    expect(r.some(Boolean)).toBe(false);
  });

  it('standing with large drift on a poor fix stays standing', () => {
    const r = ride(60, (i) => { const [x, y] = wobble(i, 12); return { x, y, acc: 25, speed: null }; });
    expect(r.some(Boolean)).toBe(false);
  });

  it('standing with drift while the phone reports a speed of zero stays standing', () => {
    const r = ride(60, (i) => { const [x, y] = wobble(i, 8); return { x, y, acc: 5, speed: 0 }; });
    expect(r.some(Boolean)).toBe(false);
  });

  it('slow skiing without phone speed shows skiing after a few seconds', () => {
    const r = ride(30, (i) => ({ x: i * 2, y: 0, acc: 10, speed: null }));
    expect(r.slice(15).every(Boolean)).toBe(true);
    const s = ride(30, (i) => ({ x: i * 1.5, y: 0, acc: 5, speed: null }));
    expect(s.slice(15).every(Boolean)).toBe(true);
  });

  it('slow skiing with the phone speed shows skiing', () => {
    const r = ride(20, (i) => ({ x: i * 2, y: 0, acc: 10, speed: 2 }));
    expect(r.slice(2).every(Boolean)).toBe(true);
  });

  it('fast skiing shows skiing at once, with or without the phone speed', () => {
    expect(ride(10, (i) => ({ x: i * 12, y: 0, acc: 5, speed: 12 })).slice(1).every(Boolean)).toBe(true);
    expect(ride(10, (i) => ({ x: i * 12, y: 0, acc: 5, speed: null })).slice(2).every(Boolean)).toBe(true);
  });

  it('missing phone speed (no speed field at all) falls back to distance', () => {
    const r = ride(20, (i) => ({ x: i * 6, y: 0, acc: 8 }));
    expect(r.slice(3).every(Boolean)).toBe(true);
    const s = ride(40, (i) => { const [x, y] = wobble(i, 3); return { x, y, acc: 8 }; });
    expect(s.some(Boolean)).toBe(false);
  });

  it('a speed hovering around the threshold does not flicker', () => {
    const pose = new RidePose();
    ride(5, (i) => ({ x: i * 3, y: 0, acc: 5, speed: 3 }), pose);
    const r = ride(20, (i) => ({ x: 15 + i, y: 0, acc: 5, speed: i % 2 ? 1.0 : 1.5 }), pose, 5000);
    expect(r.every(Boolean)).toBe(true);
  });

  it('stopping ends the pose', () => {
    const pose = new RidePose();
    ride(10, (i) => ({ x: i * 8, y: 0, acc: 5, speed: 8 }), pose);
    const r = ride(10, () => ({ x: 80, y: 0, acc: 5, speed: 0 }), pose, 10000);
    expect(r.at(-1)).toBe(false);
  });

  it('a GPS jump is ignored', () => {
    const pose = new RidePose();
    ride(10, (i) => { const [x, y] = wobble(i, 2); return { x, y, acc: 5, speed: null }; }, pose);
    expect(pose.update({ t: 10000, x: 500, y: 0, acc: 5, speed: null }).riding).toBe(false);
    expect(pose.update({ t: 11000, x: 0, y: 0, acc: 5, speed: null }).riding).toBe(false);
  });

  it('still() stands the rider when fixes stop coming', () => {
    const pose = new RidePose();
    ride(5, (i) => ({ x: i * 8, y: 0, acc: 5, speed: 8 }), pose);
    expect(pose.riding).toBe(true);
    expect(pose.still()).toEqual({ speed: 0, riding: false });
    expect(POSE.QUIET_MS).toBeGreaterThan(0);
  });
});

describe('speed shared with the group', () => {
  // friends draw the skiing pose above 1.2 m/s (src/main.js)
  const friendSees = (spd) => spd > 1.2;
  it('shows friends the same pose as the rider', () => {
    expect(friendSees(sharedSpeed(1.0, true))).toBe(true);
    expect(friendSees(sharedSpeed(2.0, false))).toBe(false);
    expect(friendSees(sharedSpeed(8, true))).toBe(true);
    expect(friendSees(sharedSpeed(0, false))).toBe(false);
  });
  it('keeps the real speed otherwise and caps it at 60 m/s', () => {
    expect(sharedSpeed(8, true)).toBe(8);
    expect(sharedSpeed(0.5, false)).toBe(0.5);
    expect(sharedSpeed(90, true)).toBe(60);
  });
});
