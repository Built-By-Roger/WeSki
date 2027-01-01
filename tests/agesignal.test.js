import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ageFromRange, mergeAge, minorFromRange, minorFromYear, isMinor, AGE_GATES } from '../src/agesignal.js';
import * as acct from '../src/account.js';
import EN from '../src/i18n/en.js';
import { LANGS, t, useTable } from '../src/i18n.js';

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

const main = readFileSync('src/main.js', 'utf8');
const cut = (from, to) => { const i = main.indexOf(from), j = main.indexOf(to, i); if (i < 0 || j < 0) throw new Error(`not in src/main.js: ${from}`); return main.slice(i, j); };

describe('"Ask a parent or guardian" (src/main.js)', () => {
  afterEach(() => useTable('en', null));
  it.each(LANGS.map(([code]) => code))('%s: says how a parent adds the child, with the names the switch and the buttons have', async (code) => {
    const table = (await import(`../src/i18n/${code}.js`)).default;
    useTable(code, code === 'en' ? null : table);
    let html = '';
    new Function('t', 'showModal', `${cut('function ageRefused(', 'function askMapHelp(')} ageRefused();`)(t, (h) => { html = h; });
    const id = (text) => Object.keys(EN).find((k) => EN[k] === text);
    const hint = html.match(/<p>(.*?)<\/p>/g)[1];
    expect(hint).toContain(table[id('This group includes a child under 13')]);
    expect(hint).toContain(table[id('Add a child')]);
    expect(hint).toContain(table[id('Join Group')]);
    expect(hint).not.toMatch(/undefined|[{}]/);
    if (code !== 'en') expect(hint).not.toContain('family group');
  });
});

describe('the Strava buttons after an answer under 13 (src/main.js)', () => {
  /** What a tap on the button does: main.js's own start of onClick, as far as the day buttons. */
  function tap(act, ageGate) {
    const did = [];
    new Function('S', 'prefs', 'dayFiles', 'sendDay', 'ageRefused', 'e', `${cut('async function onClick(', "  if (act.startsWith('fc-'))")} } onClick(e);`)(
      {}, { get: (k, d) => (k === 'ageGate' ? ageGate : d) }, { act: () => false }, { act: (a) => did.push(a) }, () => did.push('refused'),
      { target: { closest: (s) => (s === '[data-act]' ? { dataset: { act }, closest: () => null } : null) } });
    return did;
  }
  it('sends and connects nothing, and still disconnects', () => {
    for (const act of ['send-strava', 'send-strava-link', 'send-strava-go']) {
      expect(tap(act, 'under')).toEqual(['refused']);
      for (const age of ['ok', null]) expect(tap(act, age)).toEqual([act]);
    }
    expect(tap('send-strava-off', 'under')).toEqual(['send-strava-off']);
  });
});

describe('an answer under 13 given without a signal (src/main.js)', () => {
  afterEach(() => vi.unstubAllGlobals());
  /** main.js's own stopUnder13 and the start of the app that waits for the account, on the real src/account.js and a made-up server. */
  function phone(kept) {
    const server = { online: true, signedIn: true, strava: true, down: false }, store = new Map(Object.entries(kept));
    vi.stubGlobal('localStorage', { getItem: () => null, setItem() {}, removeItem() {} });
    vi.stubGlobal('fetch', async (url) => {
      if (!server.online) throw new TypeError('Failed to fetch');
      if (url === '/api/strava/disconnect') { if (server.down) return new Response('', { status: 503 }); if (server.signedIn) server.strava = false; }
      if (url === '/api/auth/signout') server.signedIn = false;
      return new Response(JSON.stringify(url === '/api/me' ? { signedIn: server.signedIn } : {}));
    });
    const prefs = { get: (k, d) => store.get(k) ?? d, set: (k, v) => store.set(k, v) };
    const none = () => {}, soon = async () => {}, screen = {}, draw = () => { screen.signedIn = acct.signedIn(); };
    const { stop, start } = new Function('prefs', 'acct', 'S', 'leaveGroup', 'afterPassChange', 'TERMS_V', 'settingSync', 'tidyMaps', 'watchPassEnd', 'renderAcctChip', 'renderSheet', 'powder',
      `${cut('async function stopUnder13(', '/** True when the person may go on')}
      return { stop: stopUnder13, start() { ${cut('const acctReady =', '\n')} return ${cut('acctReady.then(finishUnder13)', ';')}; } };`)(
      prefs, { ...acct, syncConsent: soon }, {}, async () => {}, () => acct.refreshMe(), 'v', { sync: soon }, none, none, draw, draw, { sync: soon });
    return { server, store, screen, stop, start };
  }
  it('signs the account out at the next start with a signal', async () => {
    const { server, screen, stop, start } = phone({ ageGate: 'under' });
    await acct.refreshMe();
    server.online = false;
    await stop(); await start();
    expect([acct.signedIn(), screen.signedIn]).toEqual([true, true]);
    server.online = true;
    await start();
    expect([server.signedIn, acct.signedIn()]).toEqual([false, false]);
    expect(screen.signedIn, 'the account button and an open panel are drawn again').toBe(false);
  });
  it('deletes the Strava key before signing out, also when that works only at the next start', async () => {
    const now = phone({ ageGate: 'under' });
    await acct.refreshMe(); await now.stop();
    expect([now.server.strava, now.server.signedIn]).toEqual([false, false]);
    for (const fault of [{ online: false }, { down: true }]) {
      const { server, store, stop, start } = phone({ ageGate: 'under', group: { code: 'ABC' }, contrib: true, contribW: true });
      await acct.refreshMe();
      Object.assign(server, fault);
      await stop();
      expect([store.get('group'), store.get('contrib'), store.get('contribW')]).toEqual([null, null, false]);
      expect([server.strava, server.signedIn]).toEqual([true, true]);
      Object.assign(server, { online: true, down: false });
      await start();
      expect([server.strava, server.signedIn, acct.signedIn()], JSON.stringify(fault)).toEqual([false, false, false]);
    }
  });
  it('leaves a child in the parent\'s family group, and everyone 13 or over signed in', async () => {
    const group = { code: 'ABC', kid: true }, child = phone({ ageGate: 'under', group });
    await child.start();
    expect(child.store.get('group')).toEqual(group);
    expect([child.server.signedIn, acct.signedIn()], 'the account on the child\'s phone is signed out').toEqual([false, false]);
    for (const ageGate of ['ok', null]) {
      const { server, start } = phone({ ageGate });
      await start();
      expect([server.signedIn, acct.signedIn()]).toEqual([true, true]);
    }
  });
});
