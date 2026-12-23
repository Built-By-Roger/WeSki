// Directions swept over a real map: no broken number or text, in any language.
import { describe, it, expect, afterAll } from 'vitest';
import { readFileSync } from 'node:fs';
import { Router } from '../src/routing.js';
import { Geo } from '../src/geo.js';
import { overWarning } from '../src/routesteps.js';
import { phrase } from '../src/voice.js';
import { useTable, LANGS } from '../src/i18n.js';

const metres = (m) => `${Math.round(m)} m`;
const tables = Object.fromEntries(await Promise.all(LANGS.map(async ([c]) => [c, c === 'en' ? null : (await import(`../src/i18n/${c}.js`)).default])));
afterAll(() => useTable('en', null));

describe('directions on a real map', () => {
  it('300 routes on Jay Peak: no broken text or number, in any language', () => {
    const R = JSON.parse(readFileSync('public/data/jay-peak/resort.json')), b = readFileSync('public/data/jay-peak/terrain.bin');
    R.graph ??= JSON.parse(readFileSync('public/data/jay-peak/graph.json'));
    const router = new Router(R, new Geo(R, new Uint16Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length))));
    let sd = 7;
    const rnd = () => (sd = (sd * 48271) % 2147483647) / 2147483647;
    const on = () => { const p = R.trails[Math.floor(rnd() * R.trails.length)].pts, k = 2 * Math.floor((rnd() * p.length) / 2); return { x: p[k], y: p[k + 1] }; };
    const bad = [];
    for (let i = 0; i < 300; i++) {
      const lim = i % 4, r = router.route(on(), on(), { maxDiff: lim, closed: new Set(), tol: 'normal' });
      if (!r.ok) continue;
      for (const s of r.steps) if (![s.dist, s.time, s.climb, s.lvl, s.turn].every(Number.isFinite) || s.dist < 0 || s.time < 0) bad.push(s);
      const [code] = LANGS[i % LANGS.length];
      useTable(code, tables[code]);
      const w = overWarning(R, r, lim, metres);
      for (const x of [...r.steps.map((s) => phrase(s, metres, true)), w?.title, w?.text]) if (x && /undefined|null|NaN|\{\d\}/.test(x)) bad.push(x);
    }
    useTable('en', null);
    expect(bad).toEqual([]);
  });
});
