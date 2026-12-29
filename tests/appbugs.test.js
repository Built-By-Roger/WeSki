// Small app bugs from the 2026-11-29 review (#222) and later.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadSw, res } from './swharness.js';
import { closeDay } from '../src/dayend.js';
import { ticksDue } from '../src/ticks.js';
import { stepLevel, overWarning } from '../src/routesteps.js';
import { sharedClosures, takeClosures } from '../src/mapstamp.js';

const main = readFileSync('src/main.js', 'utf8');
const fnBody = (name) => { const i = main.search(new RegExp(`(async )?function ${name}\\(`)); return main.slice(i, main.indexOf('\n}\n', i)); };

describe('service worker: group directions data (#222)', () => {
  it('does not save a group member\'s copy under the plain file name', async () => {
    const sw = loadSw({ net: () => res('{"group":1}') });
    await sw.get('/data/jay-peak/graph.json?g=ABCDEF&m=member-0001');
    expect(sw.store.has('/data/jay-peak/graph.json')).toBe(false);
    await sw.get('/data/jay-peak/graph.json', { headers: { 'x-group': 'ABCDEF', 'x-member': 'member-0001' } });
    expect(sw.store.has('/data/jay-peak/graph.json')).toBe(false);
    await sw.get('/data/jay-peak/graph.json');                 // the phone's own copy is still kept for offline use
    expect(sw.store.has('/data/jay-peak/graph.json')).toBe(true);
  });
});

describe('app screen fixes (#222)', () => {
  it('drops the "where I have skied" recorder when leaving a mountain, also the one saving the day starts', async () => {
    const day = () => ({ session: { id: 's1' }, crumbRec: { points: [] }, historyLoaded: true });
    const saved = day(), calls = [];
    await closeDay(saved, true, { end: async () => { await null; saved.session = null; saved.crumbRec = { points: [] }; calls.push('end'); }, discard: () => calls.push('discard') });
    expect(saved).toEqual({ session: null, crumbRec: null, historyLoaded: false });
    const dropped = day();
    await closeDay(dropped, false, { end: () => calls.push('end'), discard: async () => { dropped.session = null; calls.push('discard'); } });
    expect(dropped.crumbRec).toBe(null);
    const none = { ...day(), session: null };
    await closeDay(none, true, { end: () => calls.push('end'), discard: () => calls.push('discard') });
    expect(none.crumbRec).toBe(null);
    expect(calls).toEqual(['end', 'discard']);
  });
  it('a proposed meeting point starts directions the usual way', () => {
    expect(fnBody('proposeMeet')).toMatch(/startNav\(\{ type: 'meet', name \}\)/);
    expect(fnBody('proposeMeet')).not.toMatch(/S\.nav = \{/);
  });
  describe('the limit warning and steps name the level a run counts as', () => {
    const R = { trails: [{ name: 'Easy Mile', d: 0 }, { name: 'Ridge', d: 1, bb: true }, { name: 'Gully', d: 1, u: true }] };
    const step = (ref, dist = 100) => ({ kind: 'ski', ref, d: R.trails[ref].d, name: R.trails[ref].name, dist });
    const dist = (m) => `${m} m`;
    it('blue-black, unconfirmed and plain ratings', () => {
      expect([0, 1, 2].map((i) => stepLevel(R, step(i)))).toEqual(['Green', 'Blue / Black', 'Blue, rating unconfirmed']);
      expect(stepLevel(R, { d: 2 })).toBe('Black');                                        // a step on no listed run
      expect(stepLevel({ scheme: 'eu', trails: [{ d: 1, c: 2 }] }, { ref: 0, d: 1 })).toBe('Red');
    });
    it('a run drawn black that counts as harder than black says so', () => {
      const JP = { scheme: 'jp', trails: [{ name: 'Challenge', d: 3, c: 3 }, { name: 'Silky', d: 2, c: 3 }, { name: 'Off Piste', d: 3, c: 4 }, { name: 'Guess', d: 3, c: 3, u: true }] };
      const on = (ref) => ({ kind: 'ski', ref, d: JP.trails[ref].d, name: JP.trails[ref].name, dist: 100 });
      expect([0, 1, 2, 3].map((i) => stepLevel(JP, on(i)))).toEqual(['Black, expert', 'Black', 'Freeride', 'Black, expert, rating unconfirmed']);
      const w = overWarning(JP, { over: [on(0)], steps: [on(1), on(0)] }, 2, dist);
      expect([w.title, w.text]).toEqual(['No Black-only way there', 'The only route includes 100 m above your limit: Challenge (Black, expert). Everything else stays within it.']);
      expect(stepLevel({ trails: [{ d: 3 }] }, { ref: 0, d: 3 })).toBe('Double black');
    });
    it('the warning says which runs, how far, and whether you are on one now', () => {
      const ridge = step(1), gully = step(2, 50);
      expect(overWarning(R, { over: [], steps: [ridge] }, 1, dist)).toBe(null);
      const ahead = overWarning(R, { over: [ridge, gully, ridge], steps: [step(0), ridge, gully, ridge] }, 1, dist);
      expect(ahead.title).toBe('No Blue-only way there');
      expect(ahead.text).toContain('250 m above your limit: Ridge (Blue / Black), Gully (Blue, rating unconfirmed).');
      expect(overWarning(R, { over: [ridge], overNow: true, steps: [ridge] }, 1, dist).title).toBe("You're on a trail above your Blue limit");
      expect(overWarning(R, { over: [ridge, gully], overNow: true, steps: [ridge, gully] }, 1, dist).title).toBe('Above your Blue limit');
    });
    it('the app never names a step by its bare level', () => {
      expect(main).not.toMatch(/DIFF_NAMES\[s\.d\]/);
    });
  });
  it('escapes the group code on the group screen', () => {
    expect(main).toMatch(/class="bigcode">\$\{esc\(g\.code\)\}/);
  });
});

describe('group closures from another build of the map (#326)', () => {
  const mine = new Set(['t12', 'l3']), here = { build: 'new' };
  it('are sent with this phone\'s map stamp', () => {
    expect(sharedClosures(mine, here)).toEqual([['t12', 'l3'], 'new']);
  });
  it('are taken only when the stamps match', () => {
    const st = (closures, closuresBuild) => ({ closures, closuresBuild });
    expect(takeClosures(here, st(['t5'], 'new'), mine, false)).toBe(true);
    expect(takeClosures(here, st(['t5'], 'old'), mine, false)).toBe(false);   // a friend's list from an older map
    expect(takeClosures(here, st(['t5'], null), mine, false)).toBe(true);     // an app from before the stamp: as before
    expect(takeClosures(here, st(['l3', 't12'], 'new'), mine, false)).toBe(false);   // the same list already
    expect(takeClosures(here, st([], 'new'), mine, true)).toBe(false);        // joining does not clear this phone's own
    expect(takeClosures(here, st([], 'new'), mine, false)).toBe(true);        // reopened by a friend later on
  });
});

describe('timer while the app is hidden (#327)', () => {
  const due = (n, shown, nav = false) => Object.entries(ticksDue(n, shown, nav)).filter(([, on]) => on).map(([k]) => k);
  it('still refreshes the chrome, where the phone build switches background GPS, and keeps saving', () => {
    expect(due(5, false)).toEqual(['chrome', 'friendRoute']);
    expect(due(180, false, true)).toEqual(['chrome', 'friendRoute', 'autosave', 'saveTracks']);
  });
  it('draws tracks and asks for lift waits only while the app is in front', () => {
    expect(due(4, true)).toEqual(['drawTracks']);
    expect(due(90, true)).not.toContain('waits');
    expect(due(90, true, true)).toContain('waits');     // sooner while following directions
    expect(due(180, true)).toContain('waits');
    expect(due(1, true)).toEqual([]);
  });
});
