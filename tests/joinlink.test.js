// The invite link (#1027, src/joinlink.js): what is read from it, that the code leaves the address bar, and that it is
// kept until the join box can be shown. Joining through it with the real server: tests/smoke/server.mjs.
import { beforeEach, describe, expect, it } from 'vitest';
import { MAX_MEMBERS } from '../worker/room.js';
import { catchJoinLink, catchPhoneLink, groupFull, joinLink, keepJoinLink, takeJoinLink } from '../src/joinlink.js';

const SITE = 'https://skiwithme.builtbyroger.app';
const storage = (kept = {}) => ({
  kept,
  getItem: (k) => kept[k] ?? null,
  setItem: (k, v) => { kept[k] = String(v); },
  removeItem: (k) => { delete kept[k]; },
});
const blocked = { getItem() { throw new Error('off'); }, setItem() { throw new Error('off'); }, removeItem() { throw new Error('off'); } };
/** Open `address`: the link to show, and the address bar afterwards. */
function open(address, store = storage()) {
  let bar = address;
  catchJoinLink(new URL(address), { replaceState: (_s, _t, to) => { bar = new URL(to, address).href; } }, store);
  return { link: takeJoinLink(store), bar };
}

beforeEach(() => { takeJoinLink(storage()); });

describe('the invite link', () => {
  it('keeps the code after "#", the part a browser never sends', () => {
    const u = new URL(joinLink(SITE, 'K7M2QX'));
    expect(u.hash).toBe('#K7M2QX');
    expect(u.pathname + u.search).toBe('/join');
  });
  it('gives its code back and takes it out of the address bar', () => {
    expect(open(joinLink(SITE, 'K7M2QX'))).toEqual({ link: { code: 'K7M2QX' }, bar: `${SITE}/` });
  });
  it('reads small letters and a full stop a message app added', () => {
    expect(open(`${SITE}/join#k7m2qx.`).link).toEqual({ code: 'K7M2QX' });
    expect(open(`${SITE}/join/#K7M2QX`).link).toEqual({ code: 'K7M2QX' });
  });
  it('gives an empty code for anything that is not a whole group code, and still clears the address bar', () => {
    for (const bad of ['', '#', '#K7M2', '#K7M2QXAB', '#ABCDEF-GHJKMN', '#%3Cimg%20src=x%20onerror=alert(1)%3E', '#%', '?g=K7M2QX']) {
      expect(open(`${SITE}/join${bad}`), bad).toEqual({ link: { code: '' }, bar: `${SITE}/` });
    }
  });
  it('leaves every other address alone', () => {
    for (const other of ['/', '/?child=ABCDEF-GHJKMN', '/#K7M2QX', '/joined#K7M2QX', '/?skip=jay-peak']) {
      expect(open(SITE + other), other).toEqual({ link: null, bar: SITE + other });
    }
  });
});

describe('a full group', () => {
  it('is known from the look-up, before the person leaves their own group', () => {
    expect(groupFull({ members: MAX_MEMBERS - 1 })).toBe(false);
    expect(groupFull({ members: MAX_MEMBERS })).toBe(true);
    expect(groupFull({ code: 'K7M2QX' })).toBe(false);
  });
});

describe('keeping it until the box is shown', () => {
  it('survives a reload of the tab, and is shown once', () => {
    const store = storage({ 'weski:joinlink': 'K7M2QX' });
    expect(takeJoinLink(store)).toEqual({ code: 'K7M2QX' });
    expect(takeJoinLink(store)).toBe(null);
    expect(store.kept).toEqual({});
  });
  it('works in a browser that stores nothing', () => {
    keepJoinLink('K7M2QX', blocked);
    expect(takeJoinLink(blocked)).toEqual({ code: 'K7M2QX' });
    expect(takeJoinLink(blocked)).toBe(null);
  });
  it('checks a stored code again before using it', () => {
    expect(takeJoinLink(storage({ 'weski:joinlink': '"><b>' }))).toEqual({ code: '' });
  });
});

describe('a link that opens the installed app', () => {
  const read = (address) => { const store = storage(); return { ours: catchPhoneLink(address, SITE, store), link: takeJoinLink(store) }; };
  it('gives its code to the same join box', () => {
    expect(read(joinLink(SITE, 'K7M2QX'))).toEqual({ ours: true, link: { code: 'K7M2QX' } });
    expect(read(`${SITE}/join#K7M2`)).toEqual({ ours: true, link: { code: '' } });
  });
  it('ignores every other address, such as the way back from a sign-in page', () => {
    for (const other of [undefined, '', 'nonsense', 'skiwithme://signin?auth=K7M2QX', 'https://example.com/join#K7M2QX', `${SITE}.example.com/join#K7M2QX`,
      'http://skiwithme.builtbyroger.app/join#K7M2QX', `${SITE}/#K7M2QX`, `${SITE}/about#K7M2QX`]) {
      expect(read(other), other).toEqual({ ours: false, link: null });
    }
  });
});
