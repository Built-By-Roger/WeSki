import { describe, it, expect } from 'vitest';
import { FUN_PARTS, pieceGeometry, funHides } from '../src/costumes.js';
import { OUTFITS, TOPPERS, EYES, BACKS, parseLook, lookString } from '../src/look.js';
import { makeAvatar } from '../src/models.js';

const ITEMS = [...OUTFITS, ...TOPPERS, ...EYES, ...BACKS].map(([k]) => k).filter((k) => k !== 'none');

describe('costumes (#477)', () => {
  it('every item in Customize has its parts, and every part list is in Customize', () => {
    for (const k of ITEMS) expect(FUN_PARTS[k]?.length, k).toBeGreaterThan(0);
    for (const k of Object.keys(FUN_PARTS)) expect(ITEMS, k).toContain(k);
  });
  it('every piece builds to finite shapes', () => {
    for (const [k, list] of Object.entries(FUN_PARTS)) list.forEach((p, i) => {
      const a = pieceGeometry(p).attributes.position.array;
      expect(a.every(Number.isFinite), `${k} piece ${i}`).toBe(true);
    });
  });
  it('a costume replaces the hood, hair, backpack and jacket body; goggles stay unless the eyes replace them', () => {
    const L = { ...parseLook('boy-ski'), outfit: 1 };
    expect([...funHides(L, { topper: 'none', eyes: 'none' })].sort()).toEqual(['hair', 'head', 'pack', 'torso']);
    expect(funHides(parseLook('boy-ski'), { topper: 'none', eyes: 'googly' }).has('goggles')).toBe(true);
  });
  it('every rider, standing and seated, builds with every item', () => {
    for (const who of ['boy-ski', 'girl-board']) for (const [key, list] of [['outfit', OUTFITS], ['topper', TOPPERS], ['eyes', EYES], ['back', BACKS]])
      for (let i = 0; i < list.length; i++) for (const pose of ['stand', 'sit']) {
        const av = makeAvatar(lookString({ ...parseLook(who), [key]: i }), '#0a84ff', pose);
        expect(av.userData.body, `${who} ${key} ${i} ${pose}`).toBeTruthy();
      }
  });
});
