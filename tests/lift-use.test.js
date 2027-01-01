import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { Router, notForSkiers, NOT_FOR_SKIERS, ALSO_SKIERS } from '../src/routing.js';

// #662: directions never ride a tubing, sledding or toboggan lift, and never ride a climbing drag lift down,
// on maps already live (no rebuild).
const all = { maxDiff: 3, closed: new Set() };
const kinds = (r) => r.steps.map((s) => s.kind);
const net = (lifts, extra = []) => {
  // base 0 at 1000 m, top 1 at 1200 m; a black run from the top to the base; a second lift's top 2 beside it
  const nodes = [[0, 0, 1000], [0, 600, 1200], [100, 600, 1200], [100, 0, 1000]];
  const edges = [
    ...lifts.map((L, r) => ({ a: L.a ?? 0, b: L.b ?? 1, k: 'l', r, len: 600, bi: !!L.both })),
    { a: 1, b: 0, k: 'p', r: 0, len: 650 },
    ...extra,
  ].map((e) => ({ ...e, pts: [...nodes[e.a].slice(0, 2), ...nodes[e.b].slice(0, 2)] }));
  return new Router({ trails: [{ id: 0, name: 'Black', d: 2 }], lifts: lifts.map((L, id) => ({ id, dur: 300, ...L })), graph: { nodes, edges } });
};

describe('tubing and sledding lifts (#662)', () => {
  it('are never ridden', () => {
    for (const name of ['Whitewater Tube Tow', 'Tubing Carpet', 'Snow Tubing Lift', 'Sommerrodelbahn', 'Sled Hill Tow']) {
      const r = net([{ name, kind: name.includes('Carpet') ? 'carpet' : 'surface' }]).route({ node: 0 }, { node: 1 }, all);
      expect(r.ok && kinds(r).includes('lift'), name).toBe(false);
    }
  });
  it('a ski lift beside one is used as before', () => {
    const r = net([{ name: 'Tube Carpet', kind: 'carpet' }, { name: 'Summit Chair', kind: 'chair' }]).route({ node: 0 }, { node: 1 }, all);
    expect(r.ok).toBe(true);
    expect(r.steps.find((s) => s.kind === 'lift').name).toBe('Summit Chair');
  });
  it('only carpets and surface lifts: a chairlift with such a word is a real lift', () => {
    expect(notForSkiers({ name: 'Sled Dog Express', kind: 'chair' })).toBe(false);
    expect(notForSkiers({ name: 'Tube Park Lift', kind: 'surface' })).toBe(true);
    expect(notForSkiers({ name: 'Tuber Lift', kind: 'surface' })).toBe(false);
    expect(notForSkiers({ name: 'Thunder Tube', kind: 'carpet' })).toBe(false);   // Snowbird's tunnel carpet
    expect(notForSkiers({ name: 'Prodellift', kind: 'surface' })).toBe(false);    // Hündle: "rodel" inside a word
    // shared by skiers and sledders
    for (const name of ['Ski und Rodelteppich I', 'Pošta Connecting and Sledding Lift', 'YB-4 escalator for beginners and sledge']) {
      expect(notForSkiers({ name, kind: 'carpet' }), name).toBe(false);
    }
    expect(notForSkiers({ name: 'Sommerrodelbahn', kind: 'surface' })).toBe(true);
    for (const name of ['Whitewater Tube Tow', 'Tubing Carpet', 'Tube Carpet', 'Snowflake Tube Lift', 'Enquist Tube Park Lift']) {
      expect(notForSkiers({ name, kind: 'carpet' }), name).toBe(true);
    }
    expect(notForSkiers({ name: 'Lift', kind: 'surface' })).toBe(false);
  });
  it('tubing lifts under other words, on live maps; Mt. Bachelor\'s Lava Tube Carpet is a ski carpet', () => {
    for (const [name, kind] of [['Tube Town Carpet', 'carpet'], ['Tube Express', 'carpet'], ['Tube Time Lift', 'carpet'], ['Tube Lifts', 'surface'], ['Snowtube tow', 'surface'],
      ['Slittinovia', 'surface'], ['Area Bob e Slittino 1', 'carpet'], ['Télébob', 'surface'], ['№6 тюбинговый', 'surface']]) expect(notForSkiers({ name, kind }), name).toBe(true);
    expect(notForSkiers({ name: 'Lava Tube Carpet', kind: 'carpet' })).toBe(false);
  });
  it('the build uses the same words (tools/pipeline.py)', () => {
    const py = readFileSync('tools/pipeline.py', 'utf8'), words = (name) => py.match(new RegExp(`^${name} = re\\.compile\\(r"(.*)", re\\.I\\)`, 'm'))[1];
    expect(words('TUBING')).toBe(NOT_FOR_SKIERS.source);
    expect(words('ALSO_SKIERS')).toBe(ALSO_SKIERS.source);
  });
});

describe('drag lifts marked two-way (#662)', () => {
  const down = (L) => net([L]).route({ node: 1 }, { node: 0 }, { ...all, maxDiff: 0 });
  it('a drag lift that climbs is never ridden down', () => {
    const r = down({ name: 'Zillstattlift', kind: 'surface', both: true });
    expect(r.ok && kinds(r).includes('lift')).toBe(false);
  });
  it('a two-way chairlift is still ridden down', () => {
    const r = down({ name: 'Boomerang', kind: 'chair', both: true });
    expect(r.ok).toBe(true);
    expect(kinds(r)).toEqual(['lift']);
  });
  it('a flat connecting tow stays two-way', () => {
    // a tow between two base areas at almost the same height (4%, like Alta's Transfer Tow)
    const nodes = [[0, 0, 1000], [500, 0, 1020]];
    const edges = [{ a: 0, b: 1, k: 'l', r: 0, len: 500, bi: true, pts: [0, 0, 500, 0] }];
    const r = new Router({ trails: [], lifts: [{ id: 0, name: 'Transfer Tow', kind: 'surface', dur: 200 }], graph: { nodes, edges } })
      .route({ node: 1 }, { node: 0 }, all);
    expect(r.ok).toBe(true);
    expect(kinds(r)).toEqual(['lift']);
  });
});
