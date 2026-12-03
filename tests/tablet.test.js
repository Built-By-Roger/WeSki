import { describe, it, expect } from 'vitest';
import { isUprightTablet } from '../src/tablet.js';

const device = ({ touch = true, width = 600, height = 960, type } = {}) => ({
  matchMedia: () => ({ matches: touch }),
  screen: { width, height, orientation: type ? { type } : undefined },
});

describe('isUprightTablet', () => {
  it('is true for a touch tablet held upright', () => {
    expect(isUprightTablet(device({ type: 'portrait-primary' }))).toBe(true);
  });
  it('does not depend on the page size, so an on-screen keyboard cannot change it', () => {
    const win = device({ type: 'portrait-primary' });
    win.innerWidth = 600;
    win.innerHeight = 580;
    expect(isUprightTablet(win)).toBe(true);
  });
  it('is false when the tablet is turned sideways', () => {
    expect(isUprightTablet(device({ type: 'landscape-primary' }))).toBe(false);
  });
  it('falls back to the screen shape when the orientation is unknown', () => {
    expect(isUprightTablet(device())).toBe(true);
    expect(isUprightTablet(device({ width: 960, height: 600 }))).toBe(false);
  });
  it('is false for a phone and for a computer', () => {
    expect(isUprightTablet(device({ width: 390, height: 844, type: 'portrait-primary' }))).toBe(false);
    expect(isUprightTablet(device({ touch: false, width: 1440, height: 900 }))).toBe(false);
  });
});
