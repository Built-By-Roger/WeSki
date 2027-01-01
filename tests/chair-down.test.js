// Riding a chairlift down: many resorts do not allow it, so directions say to ask the lift staff first, and a place that can
// only be left that way within the skier's limit says so before the start. Which way is taken does not change (#803).
import { describe, it, expect, afterEach } from 'vitest';
import { Router } from '../src/routing.js';
import { downNote, wayOnWarning } from '../src/routesteps.js';
import { Guide } from '../src/voice.js';
import { useTable } from '../src/i18n.js';
import de from '../src/i18n/de.js';

const metres = (m) => `${Math.round(m)} m`, green = { maxDiff: 0, closed: new Set() }, ask = /ask the lift staff first/;
// Two lifts one above the other: base 0, middle 1, top 2. Runs are given as [from, to, name, level].
const nodes = [[0, 0, 1000], [0, 800, 1300], [0, 1600, 1600]];
const net = (runs = [], kind = 'chair', names = ['Lower', 'Upper'], bi = true) => {
  const edge = (a, b, k, r, extra) => ({ a, b, k, r, len: 800, pts: [...nodes[a].slice(0, 2), ...nodes[b].slice(0, 2)], ...extra });
  const R = { trails: runs.map(([, , name, d], id) => ({ id, name, d })), lifts: names.map((name, id) => ({ id, name, kind, dur: 200, len: 800 })),
    graph: { nodes, edges: [...names.map((_, r) => edge(r, r + 1, 'l', r, { bi })), ...runs.map(([a, b], r) => edge(a, b, 'p', r))] } };
  return { R, r: new Router(R) };
};
const notes = (x) => x.steps.map((s) => [s.name, downNote(s) !== '']);

describe('the line to ask the lift staff first', () => {
  it('stands under a chairlift ridden down, not under one ridden up or a gondola', () => {
    expect(notes(net().r.route({ node: 1 }, { node: 0 }, green))).toEqual([['Lower', true]]);
    expect(notes(net().r.route({ node: 0 }, { node: 1 }, green))).toEqual([['Lower', false]]);
    expect(notes(net([], 'gondola').r.route({ node: 1 }, { node: 0 }, green))).toEqual([['Lower', false]]);
  });
  it('is not for the ride someone is already on, but for the next one', () => {
    const x = net().r.route({ lift: 1, frac: 0.5, down: true, x: 0, y: 1200 }, { node: 0 }, green);
    expect(notes(x)).toEqual([['Upper', false], ['Lower', true]]);
  });
  it('is for someone riding up who has to come back down', () => {
    const x = net().r.route({ lift: 0, frac: 0.5, down: false, x: 0, y: 400 }, { node: 0 }, green);
    expect(x.steps.some((s) => downNote(s))).toBe(true);
  });
  it('is spoken once for each lift', () => {
    const route = net().r.route({ node: 1 }, { node: 0 }, green), g = new Guide(metres), nav = { route, name: 'Base', fresh: true };
    expect(g.update(nav, 0).join(' ')).toMatch(ask);
    expect(g.update({ ...nav, rerouted: true }, 0).join(' ')).not.toMatch(ask);
    const two = { ...route, steps: [{ kind: 'ski', name: 'Run', dist: 20 }, route.steps[0]] }, h = new Guide(metres);
    expect(h.update({ route: two, name: 'Base' }, 2).join(' ')).toMatch(ask);
  });
});

describe('a place whose only easy way on is a chairlift down', () => {
  const warn = ({ R, r }, o = green, at = 2) => wayOnWarning(R, r.wayOn({ node: at }, o), o.maxDiff, metres);
  afterEach(() => useTable('en', null));
  const ride = 'From there, the way on within your Green limit is riding Upper down. Ask the lift staff first: not every resort allows it.';
  it('says so, and names the harder run that is left when the staff refuse', () => {
    expect(warn(net())).toMatchObject({ title: 'The only easy way on from there is riding a chairlift down', text: ride });
    expect(warn(net([[2, 1, 'Wall', 2]])).text).toBe(`${ride} Otherwise the way on includes 800 m above your limit: Wall (Black).`);
  });
  it('says nothing when a run within the limit or a gondola leads on', () => {
    expect(warn(net([[2, 1, 'Meadow', 0]]))).toBe(null);
    expect(warn(net([[2, 1, 'Wall', 2]]), { ...green, maxDiff: 2 })).toBe(null);
    expect(warn(net([], 'gondola'))).toBe(null);
  });
  it('keeps the warning about the harder run where the chairlift only runs up or is closed', () => {
    const title = 'The way on from there is above your Green limit';
    expect(warn(net([[2, 1, 'Wall', 2]], 'chair', undefined, false)).title).toBe(title);
    expect(warn(net([[2, 1, 'Wall', 2]]), { ...green, closed: new Set(['l1']) }).title).toBe(title);
  });
  it('is spoken as a ride down, not as a run above the limit', () => {
    const M = net([[2, 1, 'Wall', 2]]), route = M.r.route({ node: 1 }, { node: 2 }, green);
    const said = new Guide(metres).update({ route, name: 'Hut', fresh: true, wayOn: warn(M) }, 5).join(' ');
    expect(said).toContain('Caution: the only easy way on from Hut is riding a chairlift down.');
    expect(said).not.toMatch(/above your limit/);
  });
  it('is in the skier\'s language, the names as they are', () => {
    useTable('de', de);
    const w = warn(net([[2, 1, 'Wall', 2]]));
    expect(w.title).toBe(de[2761]);
    expect(w.text).toMatch(/nur mit Upper talwärts\. .*800 m über deinem Limit: Wall /);
  });
});
