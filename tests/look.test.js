import { describe, it, expect } from 'vitest';
import { parseLook, lookString } from '../src/look.js';

describe('rider look', () => {
  it('older looks without a stance ride regular', () => {
    expect(parseLook('boy-board~k1h0t0a1c0g0p0q0b1n0').stance).toBe(0);
    expect(parseLook('girl-board').stance).toBe(0);
  });
  it('goofy stance survives the trip to the group and back', () => {
    const L = { ...parseLook('girl-board'), stance: 1 };
    const s = lookString(L);
    expect(s).toMatch(/s1(o|$)/);
    expect(parseLook(s).stance).toBe(1);
    expect(parseLook(s).ride).toBe('board');
  });
});

describe('fun items (#477)', () => {
  it('round-trip through the avatar string, and fit the group server limit', async () => {
    const { parseLook, lookString, OUTFITS, TOPPERS, EYES, BACKS } = await import('../src/look.js');
    const L = { ...parseLook('boy-ski'), outfit: OUTFITS.length - 1, topper: TOPPERS.length - 1, eyes: EYES.length - 1, back: BACKS.length - 1 };
    const s = lookString(L);
    expect(parseLook(s)).toEqual(L);
    expect(s).toMatch(/^(boy|girl)-(ski|board)(~[a-z0-9]{0,40})?$/);   // worker/room.js AVATAR_RE
  });

  it('an old look string has no fun items', async () => {
    const { parseLook, hasFun } = await import('../src/look.js');
    expect(hasFun(parseLook('girl-board~k1h2t3a3c0g1p0q2b0n1'))).toBe(false);
  });

  it('are locked when skiing alone without a pass, and come back when unlocked', async () => {
    const { parseLook, shownLook, hasFun } = await import('../src/look.js');
    const L = { ...parseLook('boy-ski'), outfit: 1, eyes: 2 };
    expect(hasFun(shownLook(L, { pass: false, inGroup: false }))).toBe(false);
    expect(shownLook(L, { pass: false, inGroup: false }).hair).toBe(L.hair);   // the basic look is kept
    expect(shownLook(L, { pass: true, inGroup: false })).toBe(L);
    expect(shownLook(L, { pass: false, inGroup: true })).toBe(L);
    expect(L.outfit).toBe(1);                                              // the saved choice is not changed
  });
});
