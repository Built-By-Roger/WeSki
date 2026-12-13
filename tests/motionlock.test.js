// Motion lock (#307): when the screen pauses for someone skiing, and when it must not.
import { describe, it, expect } from 'vitest';
import { MotionLock, LOCK } from '../src/motionlock.js';

// A slope falling 0.3 m per metre towards +y (a blue run), flat beyond y = 2000 (the valley).
const slope = (x, y) => (y < 2000 ? 1000 - 0.3 * y : 400);
const lift = { pts: [5000, 2000, 5000, 0] };   // a chairlift far to the east, bottom at y=2000, top at y=0

/** Feed a track: steps of [seconds, vx, vy, extra] at 1 fix a second; returns the lock state after each fix. */
function run(steps, { lock = new MotionLock([lift]), x = 0, y = 0, z = slope, t0 = 1e6, onLift = () => false, acc = 5, inBounds = () => true, gpsSpeed = true } = {}) {
  const out = [];
  let t = t0;
  for (const [secs, vx, vy, opts = {}] of steps) {
    for (let i = 0; i < secs; i++) {
      t += 1000; x += vx; y += vy;
      const speed = gpsSpeed ? Math.hypot(vx, vy) : null;
      lock.update({ t, x, y, z: opts.z ? opts.z(x, y) : z(x, y), speed, acc: opts.acc ?? acc, inBounds: inBounds(x, y), onLift: opts.lift ?? onLift(x, y) });
      out.push(lock.locked);
    }
  }
  return { out, lock, t, x, y };
}
const firstLock = (out) => out.indexOf(true);
const seeded = (s) => () => ((s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 2 ** 32);

describe('motion lock', () => {
  it('locks after 3 s skiing down a run, and unlocks 3 s after stopping', () => {
    const { out } = run([[10, 0, 8], [6, 0, 0]]);
    expect(firstLock(out)).toBe(3);            // 4th fix: fast since the 1st, 3 s later
    expect(out[9]).toBe(true);
    expect(out.slice(10, 13).every(Boolean)).toBe(true);   // still locked for the first seconds stopped
    expect(out[15]).toBe(false);
  });

  it('locks on flat ground (a cat track) too', () => {
    const { out } = run([[8, 5, 0]], { y: 2500 });
    expect(out[7]).toBe(true);
  });

  it('never locks below 3 m/s (walking, skating in a lift line)', () => {
    const { out } = run([[60, 0, 1.4], [30, 2.5, 0]]);
    expect(out.some(Boolean)).toBe(false);
  });

  it('stays locked while slowing between 1 and 3 m/s', () => {
    const { out } = run([[6, 0, 8], [20, 0, 2]]);
    expect(out.at(-1)).toBe(true);
  });

  it('a slight uphill during a run keeps it locked', () => {
    const { out } = run([[8, 0, 9], [8, 0, 5, { z:  // rising 0.75 m a second for 8 s
       (x, y) => 1000 - 0.3 * 1000 + 0.15 * (y - 1000) }], [8, 0, 9]], { y: 900 });
    expect(out.slice(4).every(Boolean)).toBe(true);
  });

  it('never locks riding a chairlift up (detected by the lift detector)', () => {
    const { out } = run([[120, 0, -5]], { x: 5000, y: 2000, onLift: (x, y) => y < 1980 });
    expect(out.some(Boolean)).toBe(false);
  });

  it('never locks on a lift the detector misses: the climb itself shows it', () => {
    // 5 m/s up the fall line, rising 1.5 m a second, far from any mapped lift
    const { out } = run([[120, 0, -5]], { x: 0, y: 1900 });
    expect(out.some(Boolean)).toBe(false);
  });

  it('a long climb after locking unlocks it (a lift missing from the map)', () => {
    const { out } = run([[8, 0, 8], [40, 0, -5]], { y: 500 });
    expect(out[7]).toBe(true);
    expect(out.at(-1)).toBe(false);
  });

  it('riding a two-way gondola down: waits for the lift detector, never locks', () => {
    const { out } = run([[60, 0, 6]], { x: 5000, y: 0, onLift: (x, y) => y > 25 });  // detector picks it up after ~5 s
    expect(out.some(Boolean)).toBe(false);
  });

  it('skiing down under a lift line locks after 6 s instead of 3', () => {
    const { out } = run([[10, 0, 8]], { x: 5010, y: 100 });
    expect(firstLock(out)).toBe(6);
  });

  it('never locks outside the map (a car on the road home)', () => {
    const { out } = run([[60, 20, 0]], { y: 2500, inBounds: () => false });
    expect(out.some(Boolean)).toBe(false);
  });

  it('leaving the map unlocks', () => {
    const { out } = run([[10, 0, 8]], { inBounds: (x, y) => y < 50 });
    expect(out[4]).toBe(true);
    expect(out.at(-1)).toBe(false);
  });

  it('poor GPS accuracy never starts a lock', () => {
    const { out } = run([[20, 0, 8, { acc: 50 }]]);
    expect(out.some(Boolean)).toBe(false);
  });

  it('a single GPS jump neither locks nor unlocks', () => {
    const lock = new MotionLock([lift]);
    const a = run([[2, 0, 0.5]], { lock, gpsSpeed: false });
    // jump 300 m in a second, then still
    lock.update({ t: a.t + 1000, x: 0, y: 301, z: slope(0, 301), speed: null, acc: 5, inBounds: true, onLift: false });
    expect(lock.locked).toBe(false);
    const b = run([[20, 0, 8]], { lock, t0: a.t + 1000, y: a.y, gpsSpeed: false });
    expect(b.out.some(Boolean)).toBe(true);   // real skiing after it still locks
  });

  it('works out speed from positions when the phone gives none', () => {
    const { out } = run([[10, 0, 8]], { gpsSpeed: false });
    expect(out[9]).toBe(true);
  });

  it.each([10, 15, 25])('standing still with no phone speed and up to 9 m of random GPS wobble unlocks (accuracy %i m)', (acc) => {
    const lock = new MotionLock([lift]);
    const a = run([[10, 0, 8]], { lock, gpsSpeed: false });
    expect(lock.locked).toBe(true);
    const rand = seeded(acc);
    const out = [];
    let wide = 0;
    for (let i = 1; i <= 60; i++) {
      const r = 4.5 * Math.sqrt(rand()), th = 2 * Math.PI * rand();
      const x = a.x + r * Math.cos(th), y = a.y + r * Math.sin(th);
      if (i > 4 && Math.hypot(x - out[i - 5]?.x, y - out[i - 5]?.y) > LOCK.NET_MS / 1000 * LOCK.SLOW) wide++;
      lock.update({ t: a.t + i * 1000, x, y, z: slope(x, y), speed: null, acc, inBounds: true, onLift: false });
      out.push({ x, y, locked: lock.locked });
    }
    expect(wide).toBeGreaterThan(10);
    expect(out.findIndex((o) => !o.locked)).toBeLessThanOrEqual(7);
    expect(out.slice(7).some((o) => o.locked)).toBe(false);
  });

  it.each([5, 15, 25])('standing still with no phone speed, one 20 m GPS jump then still never locks (accuracy %i m)', (acc) => {
    const lock = new MotionLock([lift]);
    const a = run([[10, 0, 0]], { lock, gpsSpeed: false, acc, y: 500 });
    const b = run([[1, 0, 20], [20, 0, 0]], { lock, t0: a.t, y: a.y, gpsSpeed: false, acc });
    expect(b.out.some(Boolean)).toBe(false);
  });

  it('slow skiing (2.75 m/s) with no phone speed and poor accuracy is not read as standing still', () => {
    const { out } = run([[6, 0, 8], [20, 0, 2.75, { acc: 25 }]], { gpsSpeed: false });
    expect(out[5]).toBe(true);
    expect(out.at(-1)).toBe(true);
  });

  it('slowing to 2 m/s with no phone speed stays locked', () => {
    const { out } = run([[6, 0, 8], [20, 0, 2]], { gpsSpeed: false });
    expect(out.at(-1)).toBe(true);
  });

  it('a fast fix, a 20 s gap, then a fast fix waits the 3 s again', () => {
    const lock = new MotionLock([lift]);
    const fix = (t, y) => lock.update({ t, x: 0, y, z: slope(0, y), speed: 8, acc: 5, inBounds: true, onLift: false });
    fix(1e6, 0);
    fix(1e6 + 20000, 160);
    expect(lock.locked).toBe(false);
    fix(1e6 + 22000, 176);
    expect(lock.locked).toBe(false);
    fix(1e6 + 23000, 184);
    expect(lock.locked).toBe(true);
  });

  it('with no phone speed, the first fix after a 20 s gap gives no speed and the 3 s wait starts again', () => {
    const lock = new MotionLock([lift]);
    const fix = (t, y) => lock.update({ t, x: 0, y, z: slope(0, y), speed: null, acc: 5, inBounds: true, onLift: false });
    fix(1e6, 0);
    fix(1e6 + 1000, 8);
    fix(1e6 + 21000, 168);
    expect(lock.speed).toBe(0);
    fix(1e6 + 22000, 176);
    fix(1e6 + 24000, 192);
    expect(lock.locked).toBe(false);
    fix(1e6 + 25000, 200);
    expect(lock.locked).toBe(true);
  });

  it('stopping before a 16 s gap does not count towards the 3 s needed to unlock after it', () => {
    const lock = new MotionLock([lift]);
    const a = run([[6, 0, 8], [2, 0, 0]], { lock });
    expect(lock.locked).toBe(true);
    const still = (t) => lock.update({ t, x: a.x, y: a.y, z: slope(a.x, a.y), speed: 0, acc: 5, inBounds: true, onLift: false });
    still(a.t + 16000);
    expect(lock.locked).toBe(true);
    still(a.t + 18000);
    expect(lock.locked).toBe(true);
    still(a.t + 19000);
    expect(lock.locked).toBe(false);
  });

  it('the passenger slider keeps it unlocked for 10 minutes, then the rule applies again', () => {
    const lock = new MotionLock([lift]);
    const a = run([[10, 0, 8]], { lock, y: 0 });
    expect(lock.locked).toBe(true);
    lock.passenger(a.t);
    expect(lock.locked).toBe(false);
    const b = run([[300, 0, 8]], { lock, t0: a.t, y: a.y, z: () => 400 });
    expect(b.out.some(Boolean)).toBe(false);
    const c = run([[10, 0, 8]], { lock, t0: a.t + LOCK.PASSENGER_MS, y: b.y, z: () => 400 });
    expect(c.out.at(-1)).toBe(true);
  });

  it('back on screen mid-run: locks on the second fast fix', () => {
    const lock = new MotionLock([lift]);
    run([[3, 0, 0]], { lock });
    lock.resume();
    const b = run([[3, 0, 8]], { lock, t0: 1e6 + 60000, y: 300 });
    expect(b.out[1]).toBe(true);
  });

  it('no positions for 20 s lets go of the lock', () => {
    const lock = new MotionLock([lift]);
    const a = run([[10, 0, 8]], { lock });
    expect(lock.stale(a.t + 10000)).toBe(false);
    expect(lock.locked).toBe(true);
    expect(lock.stale(a.t + LOCK.STALE_MS + 1000)).toBe(true);
    expect(lock.locked).toBe(false);
  });

  it('getting off a chair and skiing away locks only once skiing', () => {
    const { out } = run([[60, 0, -5, { lift: true }], [5, 0, 0, { lift: false }], [10, 0, 8, { lift: false }]], { x: 5000, y: 2000 });
    expect(out.slice(0, 65).some(Boolean)).toBe(false);
    expect(out.at(-1)).toBe(true);
  });
});
