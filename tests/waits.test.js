import { describe, it, expect } from 'vitest';
import { liftWaits, waitRows, addWaits, publicWaits, usualWaits, mountainClock, liftKey, isWeekend, waitJustNow, liveNow, cleanLive, currentWaits, offLimits } from '../src/waits.js';
import { ST } from '../src/tracker.js';
import { cleanSummary, addSummary, publicLiftWaits } from '../worker/evidence.js';
import { Router } from '../src/routing.js';

// One lift from (0,0) up to (0,1000), 300 m of vertical.
const LIFTS = [{ id: 0, osm: 77, name: 'Quad', seats: 4, pts: [0, 0, 0, 1000], both: false }];

/** A day: ski down to the lift base, stand `waitS` seconds, ride up. One point every 5 s. */
function day({ waitS = 240, from = 'ski', gap = false, at = null } = {}) {
  const P = []; let t = 1e6;
  const add = (x, y, z, st, g = 0) => { P.push([t, x, y, z, st, g]); t += 5000; };
  for (let i = 12; i >= 1; i--) add(40 * i, -20, 100 + 10 * i, from === 'ski' ? ST.SKI : ST.IDLE);
  // `at(i, n)` -> [x, y] says where the skier stands at step i of n (default: at the front, shuffling a metre or two)
  const n = Math.ceil(waitS / 5);
  for (let i = 0; i < n; i++) { const q = at ? at(i, n) : [10 + (i % 3), -5]; add(q[0], q[1], 100, ST.IDLE, gap && i === 3 ? 1 : 0); }
  for (let i = 0; i <= 50; i++) add(0, 20 * i, 100 + 6 * i, ST.LIFT);
  for (let i = 0; i < 5; i++) add(30 * i, 1000 - 40 * i, 400 - 10 * i, ST.SKI);
  return P;
}

describe('lift waits on the phone', () => {
  it('measures the line before a ride', () => {
    const w = liftWaits(day({ waitS: 240 }), LIFTS);
    expect(w).toHaveLength(1);
    expect(w[0].lift).toBe(0);
    expect(w[0].key).toBe('77');
    expect(w[0].wait).toBeGreaterThan(200);
    expect(w[0].wait).toBeLessThan(300);
  });
  it('leaves out a ride nobody skied up to, a GPS gap and a long break', () => {
    expect(liftWaits(day({ from: 'lodge' }), LIFTS)).toHaveLength(0);
    expect(liftWaits(day({ gap: true }), LIFTS)).toHaveLength(0);
    expect(liftWaits(day({ waitS: 45 * 60 }), LIFTS)).toHaveLength(0);
  });
  it('sends only the lift, whole minutes and the hour', () => {
    const rows = waitRows([{ lift: 0, key: '77', wait: 250, t: new Date(2026, 11, 5, 10, 42).getTime() }]);
    expect(rows).toEqual([['77', 4, 10]]);
  });
  it('names a lift without an OpenStreetMap id by its name', () => {
    expect(liftKey({ name: 'Magic Carpet' })).toBe('n:Magic Carpet');
  });
});

describe('usual waits on the server', () => {
  const SAT = '2026-12-05', MON = '2026-12-07';
  it('knows weekends', () => { expect(isWeekend(SAT)).toBe(true); expect(isWeekend(MON)).toBe(false); });
  it('publishes a lift only once five ski days reached it, and one day counts once', () => {
    const t = {};
    for (let i = 0; i < 4; i++) addWaits(t, [['77', 8, 10], ['77', 9, 10], ['77', 7, 10]], SAT);
    expect(publicWaits(t).lifts).toEqual({});
    addWaits(t, [['77', 8, 10]], SAT);
    const pub = publicWaits(t);
    expect(pub.lifts['77'].n).toBe(5);
    expect(pub.lifts['77'].any).toBe(480);
    expect(pub.lifts['77'].c).toEqual({ w10: 480 });
  });
  it('one very long wait does not move the usual wait', () => {
    const t = {};
    for (let i = 0; i < 6; i++) addWaits(t, [['77', 2, 9]], MON);
    addWaits(t, [['77', 30, 9]], MON);
    expect(publicWaits(t).lifts['77'].c.d9).toBe(120);
  });
  it('gives the hour its own figure, else the lift’s over all hours', () => {
    const t = {};
    for (let i = 0; i < 5; i++) addWaits(t, [['77', 12, 10]], SAT);
    const pub = publicWaits(t);
    expect(usualWaits(pub, LIFTS, new Date(2026, 11, 5, 10, 30))).toEqual({ 0: 750 });
    expect(usualWaits(pub, LIFTS, new Date(2026, 11, 5, 11, 30))).toEqual({ 0: 750 });   // neighbouring hour
    expect(usualWaits(pub, LIFTS, new Date(2026, 11, 7, 15, 0))).toEqual({ 0: 750 });    // weekday: all hours
    expect(usualWaits(pub, [{ osm: 1, name: 'Other' }])).toEqual({});
  });
  it('checks the rows a phone sends and keeps them out of the totals until asked for', () => {
    const now = Date.parse('2026-12-06T12:00:00Z');
    const base = { resort: 'stowe', key: 'a'.repeat(32), day: SAT, runs: [], cells: [] };
    const s = cleanSummary({ ...base, waits: [['77', 6, 10], ['77', 99, 10], ['<b>', 3, 9], ['n:Magic Carpet', 1, 25], ['n:Magic Carpet', 1, 9], 'x'] }, now);
    expect(s.waits).toEqual([['77', 6, 10], ['n:Magic Carpet', 1, 9]]);
    expect(cleanSummary({ ...base, waits: 'no' }, now).error).toBe('bad waits');
    expect(cleanSummary(base, now).waits).toEqual([]);
    const totals = { runs: {}, cells: {}, days: 0 };
    for (let i = 0; i < 5; i++) addSummary(totals, s);
    expect(Object.keys(publicLiftWaits(totals).lifts).sort()).toEqual(['77', 'n:Magic Carpet']);
    expect(publicLiftWaits({}).lifts).toEqual({});
  });
});

describe('directions with waits and a group', () => {
  // Two lifts side by side from the same base to the same top: a 2-seat chair (quicker) and a 6-seat chair.
  const lift = (id, x, seats, dur) => ({ id, name: seats + ' seater', kind: 'chair', seats, len: 1000, dur, bot: 0, top: 300, both: false, pts: [x, 0, x, 1000] });
  const R = {
    trails: [{ id: 0, name: 'Home', d: 0, pts: [10, 1000, 10, 0], z: [300, 0] }],
    lifts: [lift(0, 0, 2, 300), lift(1, 20, 6, 360)], links: [],
    graph: {
      nodes: [[10, 0, 0], [10, 1000, 300]],
      edges: [
        { a: 0, b: 1, k: 'l', r: 0, len: 1000, pts: [10, 0, 0, 0, 0, 1000, 10, 1000] },
        { a: 0, b: 1, k: 'l', r: 1, len: 1000, pts: [10, 0, 20, 0, 20, 1000, 10, 1000] },
        { a: 1, b: 0, k: 'p', r: 0, len: 1000, pts: [10, 1000, 10, 0] },
      ],
    },
  };
  const router = new Router(R);
  const go = (opts) => router.route({ x: 10, y: 5 }, { x: 10, y: 995 }, opts);
  const ride = (r) => r.steps.find((s) => s.kind === 'lift');
  it('takes the quicker lift alone, and the one that seats everyone as a group', () => {
    const solo = go({});
    expect(ride(solo).name).toBe('2 seater');
    expect(ride(solo).seats).toBeUndefined();
    const four = ride(go({ group: 4 }));
    expect(four.name).toBe('6 seater');
    expect(four.split).toBe(false);
    expect(four.seats).toBe(6);
  });
  it('a known long line sends directions to the other lift, and the step says the usual wait', () => {
    const r = go({ waits: { 0: 900, 1: 60 } });
    expect(ride(r).name).toBe('6 seater');
    expect(ride(r).wait).toBe(60);
    expect(ride(r).live).toBeUndefined();
    expect(ride(go({ waits: { 0: 900, 1: 60 }, live: { 1: 2 } })).live).toBe(2);
  });
});

describe('live waits', () => {
  it('measures the line as the skier boards, without waiting for the ride to end', () => {
    const P = day({ waitS: 300 }).filter((p) => !(p[4] === ST.LIFT && p[2] > 200));   // only the first 200 m of the ride
    const P2 = P.slice(0, P.findIndex((p) => p[4] === ST.LIFT) + 8);
    const w = waitJustNow(P2, LIFTS[0]);
    expect(w).toBeGreaterThan(240);
    expect(w).toBeLessThan(330);
    expect(waitJustNow(day({ from: 'lodge' }).slice(0, 80), LIFTS[0])).toBe(null);
  });
  it('shows a lift only when two different phones reported it in the last half hour', () => {
    const now = 1e9, m = 60e3, A = 'a'.repeat(32), B = 'b'.repeat(32), C = 'c'.repeat(32);
    expect(liveNow([{ at: now - 5 * m, k: '77', min: 9, key: A }, { at: now - 2 * m, k: '77', min: 9, key: A }], now)).toEqual({});
    expect(liveNow([{ at: now - 5 * m, k: '77', min: 9, key: A }, { at: now - 40 * m, k: '77', min: 3, key: B }], now)).toEqual({});
    const out = liveNow([{ at: now - 20 * m, k: '77', min: 2, key: A }, { at: now - 5 * m, k: '77', min: 9, key: A }, { at: now - 3 * m, k: '77', min: 7, key: B }, { at: now - m, k: '77', min: 20, key: C }], now);
    expect(out['77']).toEqual({ wait: 540, n: 3, age: 60 });   // each phone's newest: 9, 7, 20 -> middle 9 min
  });
  it('checks a live report', () => {
    const ok = { resort: 'stowe', lift: '77', min: 6, key: 'a'.repeat(32) };
    expect(cleanLive(ok)).toEqual({ ok: true, resort: 'stowe', row: { k: '77', min: 6, key: ok.key } });
    expect(cleanLive({ ...ok, min: 45 }).error).toBe('bad wait');
    expect(cleanLive({ ...ok, lift: '<x>' }).error).toBe('bad lift');
    expect(cleanLive({ ...ok, key: 'me' }).error).toBe('bad key');
  });
  it('directions take the live wait over the usual one and say so', () => {
    const pub = { lifts: { 77: { any: 120, n: 9, c: {} } }, now: { 77: { wait: 600, n: 3, age: 60 } } };
    expect(currentWaits(pub, LIFTS)).toEqual({ waits: { 0: 600 }, live: { 0: 3 } });
    expect(currentWaits({ lifts: pub.lifts }, LIFTS)).toEqual({ waits: { 0: 120 }, live: {} });
  });
});

describe('only time that looks like a lift line counts', () => {
  const shuffle = (i, n) => [60 - (50 * i) / n, -5];                       // a 60 m line moving steadily forward
  const friend = (i, n) => (i < n * 0.7 ? [55 + (i % 2), -5] : [55 - (45 * (i - n * 0.7)) / (n * 0.3), -5]);   // stand 55 m off, then walk in
  it('a line that moves forward is measured', () => {
    const w = liftWaits(day({ waitS: 600, at: shuffle }), LIFTS);
    expect(w).toHaveLength(1);
    expect(w[0].wait).toBeGreaterThan(540);
  });
  it('standing about near the lift (waiting for a friend) and then boarding is left out', () => {
    expect(liftWaits(day({ waitS: 600, at: friend }), LIFTS)).toHaveLength(0);
    const P = day({ waitS: 600, at: friend });
    expect(waitJustNow(P.slice(0, P.findIndex((p) => p[4] === ST.LIFT) + 8), LIFTS[0])).toBe(null);
  });
  it('standing at the front while the lift is stopped still counts', () => {
    expect(liftWaits(day({ waitS: 600 }), LIFTS)).toHaveLength(1);
  });
  const box = (x, y, r) => ({ pts: [x - r, y - r, x + r, y - r, x + r, y + r, x - r, y + r] });
  it('a wait that passes through a lodge is left out', () => {
    const lodge = box(55, -40, 12);
    const viaLodge = (i, n) => (i < n * 0.5 ? [55, -40] : [55 - (45 * (i - n * 0.5)) / (n * 0.5), -40 + (35 * (i - n * 0.5)) / (n * 0.5)]);
    expect(liftWaits(day({ waitS: 170, at: viaLodge }), LIFTS, [lodge])).toHaveLength(0);
    expect(liftWaits(day({ waitS: 170, at: viaLodge }), LIFTS, [])).toHaveLength(1);
  });
  it('a lift that loads inside its own station building is still measured', () => {
    const barn = box(5, -5, 30);                                           // the loading point (0, 0) is inside it
    expect(offLimits([barn, box(300, 300, 10)], LIFTS[0])).toHaveLength(1);
    expect(liftWaits(day({ waitS: 300 }), LIFTS, [barn])).toHaveLength(1);
    const top = box(0, 1010, 15);                                          // the top station counts as a station too
    expect(offLimits([top], LIFTS[0])).toHaveLength(0);
  });
});

describe('live waits use every recent report sensibly', () => {
  const now = 1e9, m = 60e3, key = (c) => c.repeat(32);
  it('with three or more phones in the last 15 minutes, older reports are left out', () => {
    const rows = [{ at: now - 28 * m, k: '77', min: 20, key: key('a') }, { at: now - 26 * m, k: '77', min: 20, key: key('b') },
      { at: now - 10 * m, k: '77', min: 4, key: key('c') }, { at: now - 6 * m, k: '77', min: 5, key: key('d') }, { at: now - 2 * m, k: '77', min: 6, key: key('e') }];
    expect(liveNow(rows, now)['77']).toEqual({ wait: 300, n: 3, age: 120 });
  });
  it('a report far out of line with the others is left out', () => {
    const rows = [{ at: now - 9 * m, k: '77', min: 4, key: key('a') }, { at: now - 6 * m, k: '77', min: 5, key: key('b') },
      { at: now - 4 * m, k: '77', min: 6, key: key('c') }, { at: now - 2 * m, k: '77', min: 28, key: key('d') }];
    expect(liveNow(rows, now)['77'].n).toBe(3);
    expect(liveNow(rows, now)['77'].wait).toBe(300);
  });
});

describe('wait hours follow the mountain\'s clock, not the phone\'s (#326)', () => {
  const boarded = Date.UTC(2026, 11, 5, 9, 42);   // Saturday 10:42 in Zermatt, 04:42 in New York, 18:42 in Tokyo
  it('files a wait under the hour it was on the mountain, wherever the phone is when it sends', () => {
    const waits = [{ lift: 0, key: '77', wait: 250, t: boarded }];
    expect(waitRows(waits, 'Europe/Zurich')).toEqual([['77', 4, 10]]);
    expect(waitRows(waits, 'America/New_York')).toEqual([['77', 4, 4]]);
    expect(waitRows(waits, 'Asia/Tokyo')).toEqual([['77', 4, 18]]);
  });
  it('looks the usual wait up by the mountain\'s hour and weekday', () => {
    const pub = { lifts: { 77: { any: 60, n: 9, c: { w10: 750, w8: 300 } } } };
    expect(usualWaits(pub, LIFTS, new Date(boarded), 'Europe/Zurich')).toEqual({ 0: 750 });
    expect(usualWaits(pub, LIFTS, new Date(boarded), 'Asia/Tokyo')).toEqual({ 0: 60 });
    const fridayNightUtc = new Date(Date.UTC(2026, 11, 4, 23, 30));   // already Saturday 08:30 in Japan
    expect(usualWaits(pub, LIFTS, fridayNightUtc, 'Asia/Tokyo')).toEqual({ 0: 300 });
    expect(usualWaits(pub, LIFTS, fridayNightUtc, 'America/New_York')).toEqual({ 0: 60 });
    expect(currentWaits(pub, LIFTS, new Date(boarded), 'Europe/Zurich').waits).toEqual({ 0: 750 });
  });
  it('falls back to the phone\'s clock without a usable time zone', () => {
    const d = new Date(boarded);
    expect(mountainClock(boarded)).toEqual({ hour: d.getHours(), day: d.getDay() });
    expect(mountainClock(boarded, 'Not/AZone')).toEqual({ hour: d.getHours(), day: d.getDay() });
  });
});
