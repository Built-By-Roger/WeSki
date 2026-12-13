import { describe, expect, it } from 'vitest';
import { ageFromRange, mergeAge, AGE_GATES } from '../src/agesignal.js';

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
