import { describe, expect, it } from 'vitest';
import { RATE_KEY, goodDay, markAsked, noteLaunch, readRate, shouldAsk, writeRate } from '../src/rateprompt.js';

const DAY = 24 * 3600 * 1000;
const solo = (runs, extra = {}) => ({ kind: 'solo', active: false, stats: { runCount: runs }, ...extra });
const group = (runs) => ({ kind: 'group', active: false, stats: { runCount: runs } });
const fresh = { launches: 2, versions: [], asked: [] };
const now = Date.UTC(2026, 11, 15);
const ask = (o) => shouldAsk({ day: solo(5), rec: fresh, version: 'abc1234', now, ...o });

function memory() {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), m };
}

describe('store rating prompt (#537)', () => {
  it('asks after a finished day with enough runs, and after any group day with a run', () => {
    expect(goodDay(solo(3))).toBe(true);
    expect(goodDay(solo(2))).toBe(false);
    expect(goodDay(group(1))).toBe(true);
    expect(goodDay(group(0))).toBe(false);
    expect(ask()).toBe(true);
  });

  it('never while the day is still being recorded, nor for a simulated or missing day', () => {
    expect(goodDay(solo(5, { active: true }))).toBe(false);
    expect(goodDay(solo(5, { sim: true }))).toBe(false);
    expect(goodDay(null)).toBe(false);
    expect(ask({ app: { recording: true } })).toBe(false);
    expect(ask({ app: { navigating: true } })).toBe(false);
  });

  it('never at the first app start', () => {
    expect(ask({ rec: { ...fresh, launches: 1 } })).toBe(false);
    expect(ask({ rec: { ...fresh, launches: 0 } })).toBe(false);
  });

  it('never during checkout, sign-in, an emergency call, a dialog or an error', () => {
    for (const sheet of ['pass', 'sos', 'signin', 'checkout']) expect(ask({ app: { sheet } })).toBe(false);
    expect(ask({ app: { modal: true } })).toBe(false);
    expect(ask({ app: { error: true } })).toBe(false);
    expect(ask({ app: { sheet: 'session' } })).toBe(true);
  });

  it('at most once per app version', () => {
    const rec = markAsked(fresh, 'abc1234', now);
    expect(ask({ rec, now: now + 60 * DAY })).toBe(false);
    expect(ask({ rec, version: 'def5678', now: now + 60 * DAY })).toBe(true);
    expect(ask({ version: 'unknown' })).toBe(false);
    expect(ask({ version: '' })).toBe(false);
  });

  it('no more than 3 times in a year, again once the oldest is a year old', () => {
    let rec = fresh;
    rec = markAsked(rec, 'v1', now);
    rec = markAsked(rec, 'v2', now + 30 * DAY);
    rec = markAsked(rec, 'v3', now + 60 * DAY);
    expect(ask({ rec, version: 'v4', now: now + 90 * DAY })).toBe(false);
    expect(ask({ rec, version: 'v4', now: now + 366 * DAY })).toBe(true);
    // old times are dropped when a new ask is recorded
    expect(markAsked(rec, 'v4', now + 400 * DAY).asked).toHaveLength(2);
  });

  it('stores its record under a weski: key and counts app starts', () => {
    const s = memory();
    expect(RATE_KEY.startsWith('weski:')).toBe(true);
    expect(readRate(s)).toEqual({ launches: 0, versions: [], asked: [] });
    noteLaunch(s); noteLaunch(s);
    expect(readRate(s).launches).toBe(2);
    writeRate(markAsked(readRate(s), 'v1', now), s);
    expect(readRate(s).versions).toEqual(['v1']);
    expect(JSON.parse(s.m.get(RATE_KEY)).asked).toEqual([now]);
  });

  it('survives blocked or damaged storage without asking again', () => {
    const broken = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(readRate(broken).launches).toBe(0);
    expect(() => writeRate(fresh, broken)).not.toThrow();
    expect(noteLaunch(broken).launches).toBe(1);
    const s = memory(); s.setItem(RATE_KEY, '{not json');
    expect(readRate(s)).toEqual({ launches: 0, versions: [], asked: [] });
  });
});
