// Small app bugs from the 2026-11-29 review (#222) that live in code the unit tests cannot run directly.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { loadSw, res } from './swharness.js';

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
  it('drops the "where I have skied" recorder when leaving a mountain', () => {
    const leave = fnBody('leaveResort');
    expect(leave.indexOf('S.crumbRec = null')).toBeGreaterThan(leave.indexOf('endSession('));
  });
  it('a proposed meeting point starts directions the usual way', () => {
    expect(fnBody('proposeMeet')).toMatch(/startNav\(\{ type: 'meet', name \}\)/);
    expect(fnBody('proposeMeet')).not.toMatch(/S\.nav = \{/);
  });
  it('the limit warning and steps name the level a run counts as', () => {
    expect(fnBody('overWarning')).toMatch(/stepLevel\(s\)/);
    expect(main).not.toMatch(/DIFF_NAMES\[s\.d\]/);
    expect(fnBody('stepLevel')).toMatch(/rating unconfirmed/);
  });
  it('escapes the group code on the group screen', () => {
    expect(main).toMatch(/class="bigcode">\$\{esc\(g\.code\)\}/);
  });
});

describe('group closures from another build of the map (#326)', () => {
  it('are sent with this phone\'s map stamp and taken only when the stamps match', async () => {
    const { sameBuild } = await import('../src/mapstamp.js');
    expect(fnBody('joinGroup')).toContain('if (sameBuild(S.resort, { build: st.closuresBuild }) && st.closures.join() !==');
    expect(main.match(/client\.setClosures\(\[\.\.\.[\w.]+\], S\.resort\.build\)/g)).toHaveLength(2);
    expect(main).not.toMatch(/client\.setClosures\(\[[^\]]*\]\)/);
    expect(sameBuild({ build: 'new' }, { build: 'old' })).toBe(false);       // a friend's list from an older map
    expect(sameBuild({ build: 'new' }, { build: null })).toBe(true);         // an app from before the stamp: as before
  });
});

describe('timer while the app is hidden (#327)', () => {
  it('still runs renderChrome, where the phone build switches background GPS', () => {
    const tick = fnBody('tick');
    const chrome = tick.indexOf('renderChrome()'), hidden = tick.indexOf('if (!shown) return');
    expect(hidden).toBeGreaterThan(0);
    expect(chrome).toBeGreaterThan(0);
    expect(chrome).toBeLessThan(hidden);
  });
});
