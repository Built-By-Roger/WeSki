import { describe, it, expect } from 'vitest';
import { slopeTilt, tiltReach, MAX_TILT } from '../src/slope.js';

describe('riders lean with the slope (#479)', () => {
  it('nose down going downhill, up going uphill, level on the flat', () => {
    expect(slopeTilt(90, 100, 20)).toBeCloseTo(Math.atan2(10, 20));      // ground 10 m lower ahead over 20 m
    expect(slopeTilt(100, 90, 20)).toBeCloseTo(-Math.atan2(10, 20));
    expect(slopeTilt(50, 50, 10)).toBe(0);
  });
  it('never more than about 40 degrees, and upright when the ground is unknown', () => {
    expect(slopeTilt(0, 1000, 10)).toBe(MAX_TILT);
    expect(slopeTilt(1000, 0, 10)).toBe(-MAX_TILT);
    expect(slopeTilt(NaN, 3, 10)).toBe(0);
    expect(slopeTilt(1, 3, 0)).toBe(0);
  });
  it('measures over about the drawn ski length, at least 3 m', () => {
    expect(tiltReach(1)).toBe(3);
    expect(tiltReach(25)).toBe(20);
  });
});
