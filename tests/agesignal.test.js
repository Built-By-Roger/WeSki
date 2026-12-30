import { describe, expect, it } from 'vitest';
import { ageFromRange, mergeAge, minorFromRange, minorFromYear, isMinor, AGE_GATES } from '../src/agesignal.js';

describe('store age signals', () => {
  it('reads Apple and Google answers', () => {
    expect(ageFromRange({ status: 'SHARED', ageRange: { upperBound: 12 } })).toBe('under');          // Apple, below 13
    expect(ageFromRange({ status: 'SHARED', ageRange: { lowerBound: 0, upperBound: 12 } })).toBe('under'); // Google
    expect(ageFromRange({ status: 'SHARED', ageRange: { lowerBound: 13, upperBound: 15 } })).toBe('ok');
    expect(ageFromRange({ status: 'SHARED', ageRange: { lowerBound: 18 } })).toBe('ok');
  });
  it('gives no answer when nothing was shared', () => {
    expect(ageFromRange(null)).toBe(null);
    expect(ageFromRange({ status: 'DECLINED' })).toBe(null);
    expect(ageFromRange({ status: 'VERIFICATION_REQUIRED' })).toBe(null);
    expect(ageFromRange({ status: 'SHARED', ageRange: {} })).toBe(null);
  });
  it('keeps the stricter answer', () => {
    expect(mergeAge('ok', 'under')).toBe('under');
    expect(mergeAge('under', 'ok')).toBe('under');
    expect(mergeAge(null, 'ok')).toBe('ok');
    expect(mergeAge(null, null)).toBe(null);
    expect(mergeAge('ok', null)).toBe('ok');
  });
  it('asks Apple for gates at least two years apart, in order', () => {
    expect(AGE_GATES.length).toBeLessThanOrEqual(3);
    AGE_GATES.slice(1).forEach((g, i) => expect(g - AGE_GATES[i]).toBeGreaterThanOrEqual(2));
  });
});

describe('under 18 (comparing totals)', () => {
  it('reads it from the store range', () => {
    const r = (lowerBound, upperBound) => minorFromRange({ status: 'SHARED', ageRange: { lowerBound, upperBound } });
    expect([r(undefined, 12), r(13, 15), r(16, 17), r(18), r(13)]).toEqual([true, true, true, false, null]);
    expect(minorFromRange({ status: 'DECLINED' })).toBe(null);
  });
  it('takes the year someone turns 18 as under 18, and asks again after a year', () => {
    const now = Date.UTC(2027, 5, 1);
    expect(minorFromYear(2009, now)).toEqual({ minor: true, at: now });
    expect(minorFromYear(2008, now).minor).toBe(false);
    expect(isMinor(minorFromYear(2009, now), now + 86400e3)).toBe(true);
    expect(isMinor(minorFromYear(2009, now), now + 366 * 86400e3)).toBe(null);
    expect(isMinor(minorFromYear(1990, now), now + 3 * 366 * 86400e3)).toBe(false);
    expect(isMinor(null)).toBe(null);
  });
});
