// Directions and their safety warnings are in the skier's language, on screen and spoken, with no English left in them.
import { describe, it, expect, afterAll } from 'vitest';
import { overWarning, wayOnWarning, stepLevel } from '../src/routesteps.js';
import { Guide, phrase } from '../src/voice.js';
import { LANGS, trText, useTable } from '../src/i18n.js';

const tables = Object.fromEntries(await Promise.all(LANGS.filter(([c]) => c !== 'en').map(async ([c]) => [c, (await import(`../src/i18n/${c}.js`)).default])));
afterAll(() => useTable('en', null));

// Names of runs and lifts are digits here, so every English word left over is the app's own.
const run = (over) => ({ name: '7', d: 0, ...over });
const US = { trails: [run({ d: 0 }), run({ d: 1 }), run({ d: 2 }), run({ d: 3 }), run({ d: 1, bb: true }), run({ d: 1, u: true })] };
const EU = { scheme: 'eu', trails: [run({ c: 0 }), run({ c: 1 }), run({ c: 2, d: 1 }), run({ c: 3, d: 2 }), run({ c: 4, d: 3 }), run({ c: 2, d: 1, u: true })] };
const dist = (m) => String(m);
const step = (o) => ({ kind: 'ski', name: '7', ref: 0, d: 0, lvl: 0, dist: 90, time: 20, climb: 0, grade: -1, turn: 0, ...o });
const ENGLISH = new Set(`the your you you're and off on limit above link marked walk trail connector route includes everything only way
  there green blue black double red rating unconfirmed take ski ride climb skate sidestep cut bear turn continue dropped pin meeting point
  caution minute minutes arrived ahead at top in then level run
  get station middle`.split(/\s+/));
// the same word in both languages, used as it should be
const SHARED = { de: ['in', 'limit', 'minute', 'route', 'skate'], nl: ['in', 'route', 'ski'], it: ['in'], fr: ['continue', 'double', 'minute', 'minutes', 'route', 'point'] };
const english = (code, s) => (s.match(/[\p{L}']+/gu) || []).filter((w) => ENGLISH.has(w.toLowerCase()) && !SHARED[code]?.includes(w.toLowerCase()));

function texts() {
  const out = [];
  const page = (s) => out.push(trText(s));   // as the page watcher shows it
  for (const R of [US, EU]) {
    const over = [...R.trails.map((t, ref) => step({ ref, d: t.d, over: true })), step({ kind: 'join', name: null, ref: -1, d: -1, lvl: 1, over: true }), step({ name: 'Connector trail', over: true })];
    for (const s of over) if (s.kind === 'ski') page(`90 · 20 · ${stepLevel(R, s)} · `);
    for (const lim of [0, 1, 2, 3]) for (const r of [{ over, steps: over, overNow: true }, { over: over.slice(0, 1), steps: over, overNow: true }, { over, steps: over, overNow: false }]) {
      const w = overWarning(R, r, lim, dist), on = wayOnWarning(R, r, lim, dist);
      for (const x of [w, on]) if (x) out.push(x.title, x.text);
    }
  }
  const names = ['7', 'Connector trail', 'the trail', null];
  const steps = [step({ kind: 'lift' }), step({ kind: 'lift', off: true }), ...names.slice(0, 2).flatMap((name) => [0, 30, -30, 90, -90].map((turn) => step({ name, turn }))),
    ...names.flatMap((name) => [0, 1, 2].map((grade) => step({ kind: 'up', name, grade }))),
    ...names.flatMap((to) => [0, 90, -90].map((turn) => step({ kind: 'cross', name: null, to, turn }))),
    ...names.map((to) => step({ kind: 'offwalk', name: null, to })), step({ kind: 'walk', name: null }), step({ kind: 'join', name: null }), step({ kind: 'link', name: null })];
  for (const s of steps) out.push(phrase(s, dist), phrase(s, dist, true));
  for (const name of ['Dropped pin', 'Meeting point']) {
    const say = (nav, speed = 5) => out.push(...new Guide(dist).update({ name, ...nav }, speed));
    const two = [step({ over: true }), step({ name: 'Connector trail', over: true })];
    say({ arrived: true });
    say({ fresh: true, rerouted: true, wayOn: {}, route: { time: 30, steps: two } });
    say({ fresh: true, route: { time: 600, steps: [step()] } });
    say({ route: { time: 30, steps: [step({ dist: 10 })] } });
    say({ route: { time: 30, steps: [step({ dist: 10 }), two[1]] } });
    say({ route: { time: 30, steps: [step({ dist: 140 }), two[1]] } }, 1);
    for (const off of [false, true]) say({ route: { time: 30, steps: [step({ kind: 'lift', dist: 90, off }), two[1]] } });
  }
  return out;
}

describe('directions in the skier\'s language', () => {
  for (const [code] of LANGS.filter(([c]) => c !== 'en')) {
    it(`${code}: no English left in warnings, levels, steps or spoken directions`, () => {
      useTable(code, tables[code]);
      const all = texts();
      expect(all.length).toBeGreaterThan(150);
      expect([...new Set(all)].filter((x) => english(code, x).length || /undefined|null|NaN|\{\d\}/.test(x))).toEqual([]);
    });
  }
  it('English stays as it was', () => {
    useTable('en', null);
    const w = overWarning(US, { over: [step({ ref: 2, d: 2, over: true })], steps: [], overNow: false }, 1, dist);
    expect(w).toEqual({ title: 'No Blue-only way there', text: 'The only route includes 90 above your limit: 7 (Black). Everything else stays within it.' });
    expect(phrase(step({ name: 'Connector trail' }), dist)).toBe('ski Connector trail');
  });
  it('a real run name is never translated', () => {
    useTable('de', tables.de);
    expect(phrase(step({ name: 'Blue' }), dist)).toContain('Blue');
  });
  it('a separator left round a phrase does not stop the page translating it', () => {
    useTable('de', tables.de);
    expect(trText(' · Red · ')).toBe(' · Rot · ');
    expect(trText('Upper Northway · ')).toBe('Upper Northway · ');
  });
});
