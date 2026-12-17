import { describe as group, it, expect } from 'vitest';
import { coarsen, matchShift, motion, motionAt, advect, blend, modelAt, fadeAt, bridge, sourceNowcast, nowcastParts } from '../src/radarnowcast.js';
import { describe, outlook } from '../src/radar.js';

const N = 260;
/** A grid with a band of precipitation: blobs centred at (x, y), radius r, strength s. */
const grid = (blobs, n = N) => {
  const dbz = new Int8Array(n * n), snow = new Uint8Array(n * n);
  for (const [cx, cy, r, s = 30, sn = 0] of blobs) {
    for (let y = Math.max(0, Math.floor(cy - r)); y <= Math.min(n - 1, cy + r); y++) for (let x = Math.max(0, Math.floor(cx - r)); x <= Math.min(n - 1, cx + r); x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r) { dbz[y * n + x] = Math.max(dbz[y * n + x], Math.round(s * (1 - (0.6 * d) / r))); snow[y * n + x] = sn; }
    }
  }
  return { dbz, snow, n };
};
// an irregular storm: a few blobs of different sizes, so a match has one clear best place
const storm = (ox, oy) => grid([[60 + ox, 80 + oy, 18, 35], [95 + ox, 70 + oy, 10, 25], [75 + ox, 120 + oy, 14, 40], [130 + ox, 100 + oy, 8, 20], [40 + ox, 150 + oy, 12, 30]]);
const at = (min) => new Date(Date.UTC(2026, 11, 17, 12, 0) + min * 60e3).toISOString().replace(/\.\d+Z$/, 'Z');

group('nowcast: motion from the live radar', () => {
  it('finds how far a storm moved between two pictures', () => {
    const a = coarsen(storm(0, 0)), b = coarsen(storm(12, -8));   // 12 km east, 8 km north
    const s = matchShift(a, b, 6);
    expect(s.dx * 4).toBeCloseTo(12, -0.5);
    expect(s.dy * 4).toBeCloseTo(-8, -0.5);
  });
  it('measures the speed from three pictures 20 minutes apart (about 36 km/h towards the east-north-east)', () => {
    const live = [0, 1, 2].map((k) => ({ time: at(-40 + 20 * k), grid: storm(10 * k, -4 * k) }));
    const mo = motion(live);
    expect(mo).not.toBeNull();
    expect(mo.u * 20).toBeGreaterThan(8);
    expect(mo.u * 20).toBeLessThan(12);
    expect(mo.v * 20).toBeGreaterThan(-6);
    expect(mo.v * 20).toBeLessThan(-2);
    expect(mo.field).toHaveLength(9);
  });
  it('gives up when there is too little precipitation, too few pictures, or the pictures disagree', () => {
    const speck = grid([[100, 100, 2]]);
    expect(motion([{ time: at(-20), grid: speck }, { time: at(0), grid: speck }])).toBeNull();
    expect(motion([{ time: at(0), grid: storm(0, 0) }])).toBeNull();
    expect(motion(null)).toBeNull();
    // east then west: no steady motion to carry on
    const zigzag = [{ time: at(-40), grid: storm(0, 0) }, { time: at(-20), grid: storm(14, 0) }, { time: at(0), grid: storm(0, 0) }];
    expect(motion(zigzag)).toBeNull();
  });
  it('a storm that does not move stays put', () => {
    const live = [0, 1, 2].map((k) => ({ time: at(-40 + 20 * k), grid: storm(0, 0) }));
    const mo = motion(live);
    expect(mo).not.toBeNull();
    expect(Math.hypot(mo.u, mo.v) * 60).toBeLessThan(3);
  });
});

group('nowcast: carrying the radar on', () => {
  it('moves the picture along the motion and keeps its strength', () => {
    const g = storm(0, 0), mo = { u: 0.5, v: 0, field: null };    // 30 km an hour east
    const later = advect(g, mo, 60);
    expect(later.dbz[120 * N + 105]).toBe(g.dbz[120 * N + 75]);   // the blob at x 75 is now at x 105
    expect(Math.max(...later.dbz)).toBe(Math.max(...g.dbz));
    expect(later.dbz[120 * N + 75]).toBe(0);
  });
  it('blends the motion of the parts of the picture smoothly', () => {
    const field = [];
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) field.push({ x: 43 + 87 * i, y: 43 + 87 * j, u: i, v: 0 });
    const mo = { u: 1, v: 0, field };
    expect(motionAt(mo, 43, 43)[0]).toBeCloseTo(0);
    expect(motionAt(mo, 130, 130)[0]).toBeCloseTo(1);
    expect(motionAt(mo, 86.5, 100)[0]).toBeCloseTo(0.5);
    expect(motionAt({ u: 2, v: 3 }, 10, 10)).toEqual([2, 3]);
  });
  it('fades from nowcast to model between one and two hours', () => {
    expect(fadeAt(15)).toBe(0);
    expect(fadeAt(60)).toBe(0);
    expect(fadeAt(90)).toBeCloseTo(0.5);
    expect(fadeAt(120)).toBe(1);
    const a = grid([[50, 50, 10, 30, 1]]), b = grid([[200, 200, 10, 30, 0]]);
    const mid = blend(a, b, 0.5);
    expect(mid.dbz[50 * N + 50]).toBe(15);
    expect(mid.snow[50 * N + 50]).toBe(1);
    expect(mid.dbz[200 * N + 200]).toBe(15);
    expect(mid.snow[200 * N + 200]).toBe(0);
    expect(blend(a, b, 0.9).dbz[50 * N + 50]).toBe(0);   // 3 dBZ: too weak to show
  });
  it('reads the model between two of its pictures', () => {
    const model = [{ time: at(60), grid: grid([[50, 50, 10, 20]]) }, { time: at(120), grid: grid([[50, 50, 10, 40]]) }];
    expect(modelAt(model, Date.parse(at(90))).dbz[50 * N + 50]).toBe(30);
    expect(modelAt(model, Date.parse(at(60)))).toBe(model[0].grid);
    expect(modelAt(model, Date.parse(at(30)))).toBeNull();
    expect(modelAt(model, Date.parse(at(150)))).toBeNull();
  });
});

group('nowcast: the bridge from radar to forecast', () => {
  const model = Array.from({ length: 16 }, (_, k) => ({ time: at(15 * (k + 1)), grid: grid([[200, 60, 20, 30]]) }));
  it('every 15 minutes after the last radar picture: nowcast alone, then blended, then the model', () => {
    const last = { time: at(0), grid: storm(0, 0) }, mo = { u: 0.5, v: 0, field: null };
    const b = bridge({ last, mo, model });
    expect(b.map((f) => f.tau)).toEqual([15, 30, 45, 60, 75, 90, 105]);
    expect(b.slice(0, 4).every((f) => f.w === 0)).toBe(true);
    expect(b[5].w).toBeCloseTo(0.5);
    // the first bridge picture continues from the radar: the same storm, moved 7.5 km
    expect(b[0].grid.dbz[120 * N + 82]).toBe(last.grid.dbz[120 * N + 75]);
  });
  it('starts on the next quarter hour when the radar picture is between two', () => {
    const b = bridge({ last: { time: at(-8), grid: storm(0, 0) }, mo: { u: 0, v: 0 }, model });
    expect(b[0].time).toBe(at(0));
    expect(b[0].tau).toBe(8);
  });
  it('with no model pictures (Alaska) the nowcast stops at an hour', () => {
    const b = bridge({ last: { time: at(0), grid: storm(0, 0) }, mo: { u: 0, v: 0 }, model: [] });
    expect(b.at(-1).tau).toBe(60);
  });
  it('falls back to nothing when the motion is unknown', () => {
    expect(bridge({ last: { time: at(0), grid: storm(0, 0) }, mo: null, model })).toEqual([]);
    expect(bridge({ last: null, mo: { u: 0, v: 0 }, model })).toEqual([]);
  });
  it('uses a source\'s own nowcast pictures when it has them (Météo-France), fading later', () => {
    const own = [15, 30, 45, 60, 90, 120, 150, 165].map((m) => ({ time: at(m), grid: storm(m / 10, 0) }));
    const b = bridge({ last: { time: at(0), grid: storm(0, 0) }, own, model, fade: [120, 180] });
    expect(b.map((f) => f.tau)).toEqual([15, 30, 45, 60, 90, 120, 150, 165]);
    expect(b[6].w).toBeCloseTo(0.5);
  });
  it('the sentence about the mountain reads the nowcast: snow arriving within the hour', () => {
    // a storm 30 km west of the middle, moving east at 30 km/h: over the mountain in about an hour
    const mid = (N - 1) / 2, last = { time: at(0), grid: grid([[mid - 30, mid, 12, 30, 1]]) };
    const b = bridge({ last, mo: { u: 0.5, v: 0 }, model: [] });
    const o = outlook(b.map((f) => ({ time: f.time, say: describe(f.grid) })), null, 'hour');
    expect(o.kind).toBe('starts');
    expect(o.what).toBe('snow');
    expect(Date.parse(o.time) - Date.parse(at(0))).toBeLessThanOrEqual(45 * 60e3);
  });
});

group('a source\'s own nowcast is not replaced by the phone\'s', () => {
  const g = grid([[130, 130, 30]]);
  const live = ['2026-12-17T10:00:00Z', '2026-12-17T10:20:00Z', '2026-12-17T10:40:00Z'].map((time, k) => ({ time, grid: g, now: k === 2, bytemp: true }));
  const model = { time: '2026-12-17T12:00:00Z', grid: g, future: true, bytemp: true };
  const moved = () => ({ u: 1, v: 0, field: [] });
  it('knows the JMA and INCA nowcast pictures, and nothing else', () => {
    expect(sourceNowcast({ q: 'k=n&b=20261217100000&v=20261217110000' })).toBe(true);    // JMA nowcast
    expect(sourceNowcast({ q: 'l=a&k=gs&r=202612171000&t=2026-12-17T11:00:00Z&bb=1,2,3,4' })).toBe(true);   // Austria's INCA
    expect(sourceNowcast({ q: 'l=a&k=ms&t=2026-12-17T10:40:00Z' })).toBe(false);          // MeteoSwiss's live radar
    expect(sourceNowcast({ q: 'k=i&b=1&v=2' })).toBe(false);                               // JMA's model hours
    expect(sourceNowcast({ q: 'l=m&t=2026-12-17T12:00:00Z' })).toBe(false);
    expect(sourceNowcast({})).toBe(false);
  });
  it('makes no phone nowcast over INCA or JMA frames, and one where there is none', () => {
    const inca = { time: '2026-12-17T11:00:00Z', grid: g, future: true, bytemp: true, nowcast: true, srcNc: true };
    expect(nowcastParts('eu', [...live, inca, model], [], moved)).toBe(null);
    expect(nowcastParts('fr', [...live, inca, model], [{ time: '2026-12-17T11:00:00Z', grid: g }], moved)).toBe(null);
    expect(nowcastParts('jp', [...live, model], [], moved)).toBe(null);
    const phone = nowcastParts('eu', [...live, model], [], moved);
    expect(phone.mo).toBeTruthy();
    expect(phone.model).toEqual([model]);
    // and with Météo-France's nowcast (delivered apart, `own`), that one is used, not the phone's
    const mf = nowcastParts('fr', [...live, model], [{ time: '2026-12-17T11:00:00Z', grid: g }], moved);
    expect(mf.own).toHaveLength(1);
    expect(mf.mo).toBeUndefined();
  });
});
