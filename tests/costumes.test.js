import { describe, it, expect } from 'vitest';
import * as THREE from 'three';
import { FUN_PARTS, pieceGeometry, funHides, ownHead, suitLimbs } from '../src/costumes.js';
import { OUTFITS, TOPPERS, EYES, BACKS, parseLook, lookString, lookColors, hasFun, shownLook } from '../src/look.js';
import { makeAvatar } from '../src/models.js';

const ITEMS = [...OUTFITS, ...TOPPERS, ...EYES, ...BACKS].map(([k]) => k).filter((k) => k !== 'none');

describe('costumes (#477)', () => {
  it('every item in Customize has its parts, and every part list is in Customize', () => {
    for (const k of ITEMS.filter((x) => x !== 'bare')) expect(FUN_PARTS[k]?.length, k).toBeGreaterThan(0);   // no goggles: nothing added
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
    // a balloon, umbrella or kite is tied to the backpack, which stays on; the other back items take its place
    const back = (key) => funHides(parseLook('boy-ski~y' + BACKS.findIndex((b) => b[0] === key).toString(36)), { back: key });
    for (const key of ['balloon', 'umbrella', 'kite']) expect(back(key).has('pack')).toBe(false);
    for (const key of ['shell', 'jetpack', 'chest']) expect(back(key).has('pack')).toBe(true);
    // the alien's goggles and the astronaut's visor are their own (no ski goggles on top); the snowman's arms are twigs
    const suit = (key) => funHides({ ...parseLook('boy-ski'), outfit: OUTFITS.findIndex((o) => o[0] === key) }, { outfit: key });
    for (const key of ['alien', 'astronaut']) expect(suit(key).has('goggles'), key).toBe(true);
    expect(suit('penguin').has('goggles')).toBe(false);
    expect(suit('snowman').has('sleeves')).toBe(true);
  });
  it('every rider, standing and seated, builds with every item', () => {
    for (const who of ['boy-ski', 'girl-board']) for (const [key, list] of [['outfit', OUTFITS], ['topper', TOPPERS], ['eyes', EYES], ['back', BACKS]])
      for (let i = 0; i < list.length; i++) for (const pose of ['stand', 'sit']) {
        const av = makeAvatar(lookString({ ...parseLook(who), [key]: i }), '#0a84ff', pose);
        expect(av.userData.body, `${who} ${key} ${i} ${pose}`).toBeTruthy();
      }
  });
});

describe('a costume is its own body (#477)', () => {
  const skinOf = (who) => new THREE.Color(lookColors(parseLook(who), '#0a84ff').skin);
  const hasColour = (mesh, c) => {
    const col = mesh.geometry.attributes.color.array;
    for (let i = 0; i < col.length; i += 3) if (Math.abs(col[i] - c.r) + Math.abs(col[i + 1] - c.g) + Math.abs(col[i + 2] - c.b) < 1e-4) return true;
    return false;
  };
  it('with a costume that has its own head, nothing of the rider’s head shows; the jacket body is gone in every costume', () => {
    for (const who of ['boy-ski', 'girl-board']) for (let i = 1; i < OUTFITS.length; i++) {
      const key = OUTFITS[i][0], L = { ...parseLook(who), outfit: i };
      const hides = funHides(L, { outfit: key });
      expect(hides.has('torso'), key).toBe(true);
      const av = makeAvatar(lookString(L), '#0a84ff');
      const skin = hasColour(av.userData.body, skinOf(who));
      expect(skin, `${who} ${key}: rider's face ${ownHead(key) ? 'pokes through' : 'should show'}`).toBe(!ownHead(key));
    }
  });
  it('no goggles is free for everyone: it shows the rider’s eyes without goggles, also without a pass', () => {
    const bare = EYES.findIndex((e) => e[0] === 'bare'), L = { ...parseLook('boy-ski'), eyes: bare };
    expect(bare).toBe(EYES.length - 1);                                  // new items go at the end of the lists
    expect(hasFun(L)).toBe(false);
    expect(shownLook(L, { pass: false, inGroup: false }).eyes).toBe(bare);
    const hides = funHides(L, { eyes: 'bare' });
    expect(hides.has('goggles') && hides.has('strap')).toBe(true);
    expect(() => makeAvatar(lookString(L), '#0a84ff')).not.toThrow();
  });
  it('only the French fries and the cocoa mug show the rider’s face', () => {
    expect(OUTFITS.slice(1).map(([k]) => k).filter((k) => !ownHead(k))).toEqual(['fries', 'cocoa']);
  });
  it('a costume is a complete body: arms and legs in its colours, no jacket sleeves or trousers', () => {
    const jacket = new THREE.Color('#0a84ff');
    for (let i = 1; i < OUTFITS.length; i++) {
      const key = OUTFITS[i][0];
      expect(suitLimbs(key), key).toHaveLength(2);
      // the right arm is only sleeve, glove, pole and the costume's own arm pieces: never the jacket colour
      const av = makeAvatar('boy-ski~o' + i.toString(36), '#0a84ff');
      expect(hasColour(av.userData.arm.children[0], jacket), key).toBe(false);
    }
    // the banana has nothing else in the jacket colour, so none of it may show anywhere
    expect(hasColour(makeAvatar('boy-ski~o1', '#0a84ff').userData.body, jacket)).toBe(false);
  });
});
