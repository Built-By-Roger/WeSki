// The figures and words of the directions: the climb on foot is part of the metres up, a hike's figures are said once, no blank
// between Japanese and Chinese sentences, a small letter inside a German line. And the quicker search for a gentle walk
// finds the same places as looking at every run.
import { readFileSync } from 'node:fs';
import { afterEach, describe, expect, it } from 'vitest';
import { Geo, lineLength, nearestOnLine } from '../src/geo.js';
import { Router, WALK_MAX } from '../src/routing.js';
import { hikeWarning, midSentence, onFoot, stepFigures } from '../src/routesteps.js';
import { cueLine, Guide } from '../src/voice.js';
import { t, useTable } from '../src/i18n.js';
import de from '../src/i18n/de.js';
import ja from '../src/i18n/ja.js';
import zh from '../src/i18n/zh.js';

const STEEP_EXTRA = 300;   // as in src/routing.js
afterEach(() => useTable('en', null));
const metres = (m) => `${Math.round(m)} m`, secs = (s) => `${Math.round(s)}s`;

const dir = new URL('../public/data/jay-peak/', import.meta.url), R = JSON.parse(readFileSync(new URL('resort.json', dir)));
R.graph ??= JSON.parse(readFileSync(new URL('graph.json', dir)));
const bin = readFileSync(new URL('terrain.bin', dir)), geo = new Geo(R, new Uint16Array(bin.buffer.slice(bin.byteOffset, bin.byteOffset + bin.length)));
const jay = new Router(R, geo);
// the same places on every run
const places = (n, far) => { let seed = 7; const rnd = () => (seed = (seed * 1103515245 + 12345) % 2147483648) / 2147483648;
  return Array.from({ length: n }, () => { const [x, y] = R.graph.nodes[Math.floor(rnd() * R.graph.nodes.length)], a = rnd() * 6.283, d = rnd() * far; return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; }); };

describe('metres up', () => {
  // a path of 400 m that goes up 30, down 20 and up 30 again: 40 higher at its end, 60 climbed
  const z = (x) => 1500 + (x < 150 ? x * 0.2 : x < 250 ? 30 - (x - 150) * 0.2 : 10 + (Math.min(x, 400) - 250) * 0.2);
  const pts = Array.from({ length: 41 }, (_, i) => [i * 10, 0]).flat();
  const map = (mark) => new Router({ id: 'x', trails: [], lifts: [{ id: 0, name: 'Chair', dur: 400 }], graph: { nodes: [[0, -3000, 1000], [0, 0, 1500], [400, 0, 1540]],
    edges: [{ a: 0, b: 1, k: 'l', r: 0, len: 3000, bi: false, pts: [0, -3000, 0, 0] }, { a: 1, b: 2, k: 'w', r: -1, len: 400, bi: true, pts, ...mark }] } }, { elev: z });
  it('a hike counts all it climbs, as its own line says', () => {
    const r = map({ hike: 1 }).route({ node: 0 }, { node: 2 }, { maxDiff: 3, closed: new Set(), tol: 'high' });
    expect(onFoot(r).up).toBeGreaterThan(50);
    expect(r.vertUp).toBeCloseTo(500 + onFoot(r).up, 3);
    expect(r.climb).toBeCloseTo(40, 3);   // what the uphill setting looks at is as before
  });
  it('are never fewer than the metres up on foot (Jay Peak)', () => {
    const all = places(160, 300);
    let off = 0;
    for (let i = 0; i + 1 < all.length; i += 2) {
      const r = jay.route(all[i], all[i + 1], { maxDiff: 3, closed: new Set(), tol: 'high' });
      if (!r.ok) continue;
      if (r.steps.some((s) => s.kind === 'offwalk' && s.climb > 5)) off++;
      expect(r.vertUp).toBeGreaterThanOrEqual((onFoot(r)?.up ?? 0) - 1e-6);
    }
    expect(off).toBeGreaterThan(10);
  });
});

describe('the words of a step', () => {
  it('a hike has its length and climb in its own line, other steps under it', () => {
    expect(stepFigures({ kind: 'walk', hike: true, dist: 670, time: 960, rise: 77 }, metres, secs, metres)).toBe('960s');
    expect(stepFigures({ kind: 'walk', dist: 311, time: 300, climb: 9 }, metres, secs, metres)).toBe('311 m · 300s · 9 m climb');
    expect(stepFigures({ kind: 'ski', dist: 52, time: 6, climb: 0 }, metres, secs, metres)).toBe('52 m · 6s');
  });
  it('a German verb gets a small letter after "dann", a noun or a name does not', () => {
    useTable('de', de);
    const say = (en, ...a) => midSentence(t(en, ...a), a.at(-1));
    expect(t('{0}, then {1}', t('Ski {0}', 'Rientro'), say('Ride {0}', 'Arabba Fly'))).toBe('Fahre Rientro, dann nimm Arabba Fly');
    expect(say('Ski {0}', 'Nimm Zwei')).toBe('fahre Nimm Zwei');
    for (const en of ['Skate back {0}', 'Climb back {0}', 'Sidestep back up {0}', 'Cut across {0}', 'Walk {0}', 'Walk {0} off the trail to the finish', 'Continue {0}']) expect(say(en, '40 m'), en).toMatch(/^[a-z]/);
    expect(midSentence(t('Hike {0}, {1} up', '670 m', '77 m'))).toBe('Aufstieg zu Fuß 670 m, 77 m bergauf');
    expect(midSentence(t('Hike {0}', '90 m'))).toBe('Fußweg 90 m');
    expect(midSentence('Steigeralm', 'Steigeralm')).toBe('Steigeralm');
    expect(midSentence('Fahre', 'Fahre')).toBe('Fahre');
  });
  it('other languages as before', () => {
    expect(midSentence('Ride Summit', 'Summit')).toBe('ride Summit');
    expect(midSentence('Summit weiter', 'Summit')).toBe('Summit weiter');
  });
  it('no blank between Japanese or Chinese sentences, on screen and aloud', () => {
    const steps = [{ kind: 'walk', hike: true, gate: true, name: null, dist: 670, time: 900, rise: 77, drop: 0, climb: 71, beside: 40, over: true }, { kind: 'lift', name: 'A', ref: 0, dist: 500, time: 200, climb: 0, ask: true }];
    const route = { ok: true, time: 1100, steps };
    for (const [code, table] of [['ja', ja], ['zh', zh]]) {
      useTable(code, table);
      const said = [hikeWarning(route, metres, metres).text, ...new Guide(metres).update({ route, name: 'B', fresh: true, rerouted: true }, 1), cueLine('turn', { route, name: 'B' }, metres)];
      for (const s of said) expect(s).not.toMatch(/[。！？] /);
      expect(said[0]).toMatch(/。./);
    }
    useTable('en', null);
    expect(hikeWarning(route, metres, metres).text).toBe('670 m on foot, 77 m up. Through the resort’s gate: check that it is open. There is steep ground on the way or close beside it. Follow the resort’s signs and ask ski patrol.');
  });
});

describe('places for a gentler walk', () => {
  it('are the same as when every run is measured (Jay Peak)', () => {
    let some = 0;
    places(400, 500).forEach((p, i) => {
      const opts = { maxDiff: i % 4, closed: new Set(i % 5 ? [] : ['t' + (i % R.trails.length)]) }, above = i % 2 === 1;
      const near = Math.min(...jay.edges.filter((e) => e.k === 'p' || e.k === 'w').map((e) => nearestOnLine(e.pts, p.x, p.y).d)), all = [];
      jay.edges.forEach((e, k) => {
        if ((e.k !== 'p' && e.k !== 'w') || jay.blocked(e, opts) || (e.k === 'p' && jay.level(e.r) > opts.maxDiff) !== above) return;
        const n = nearestOnLine(e.pts, p.x, p.y);
        if (n.d <= WALK_MAX && n.d <= near + STEEP_EXTRA) all.push({ e: k, d: n.d, along: (n.along * e.len) / (lineLength(e.pts) || 1), x: n.x, y: n.y, walk: true });
      });
      const want = all.sort((a, b) => a.d - b.d).filter((s) => !jay._steep(p.x, p.y, s.x, s.y)).slice(0, 40);
      if (want.length) some++;
      expect(jay._gentleSnaps(p, opts, above)).toEqual(want);
    });
    expect(some).toBeGreaterThan(100);
  });
});
