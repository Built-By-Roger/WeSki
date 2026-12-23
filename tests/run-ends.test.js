// A run that goes on past the last run or lift it meets and stops in the open ("some trails extend past where they
// connect"). tools/run_ends.mjs finds them, on the maps as they are. It is right only about half the time, so every end
// known today is in tests/fixtures/run-ends.json with what was judged (too far / last piece missing / fine / unclear)
// and only a new one fails here. Look at a new one on the map first: shorten the run (or draw its last piece) when it is
// wrong, or add it to the list with its judgement ("New run ends" in docs/MAP_CONFIG.md).
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { newEnds, runEnds } from '../tools/run_ends.mjs';

const KNOWN = JSON.parse(readFileSync('tests/fixtures/run-ends.json', 'utf8'));
const LISTED = JSON.parse(readFileSync('public/data/index.json', 'utf8')).map((x) => x.id);
const JUDGED = ['too far', 'last piece missing', 'fine', 'unclear'];
const ids = LISTED.filter((id) => existsSync(`public/data/${id}/resort.json`));

// Made up: Main goes down 400 m from a lift's top to its base. Side leaves it at the top and meets it again 200 m
// lower at (0, 200), then goes on `past` metres to the side, away from everything.
function made(past, { join = false, hide = false } = {}) {
  const main = [0, 400, 0, 300, 0, 200, 0, 100, 0, 0];
  const side = [0, 400, -80, 300, 0, 200, ...(past ? [past, 200] : [])];
  const nodes = [[0, 400, 400], [0, 0, 0], [0, 200, 200], [past, 200, 190]];
  const edges = [{ k: 'l', r: 0, a: 1, b: 0 }, { k: 'p', r: 0, a: 0, b: 2 }, { k: 'p', r: 0, a: 2, b: 1 }, { k: 'p', r: 1, a: 0, b: 2 }];
  if (past) edges.push({ k: 'p', r: 1, a: 2, b: 3 });
  if (join) edges.push({ k: 'x', a: 3, b: 1 }, { k: 'w', a: 3, b: 1, bi: true });
  return {
    trails: [{ osm: 1, name: 'Main', pts: main }, { osm: 2, name: 'Side', pts: side, ...(hide && { hide: true }) }],
    lifts: [{ name: 'Lift', pts: [0, 0, 0, 400] }], pois: [], buildings: [], graph: { nodes, edges },
  };
}

describe('run ends: the finder, on a made-up mountain', () => {
  it('finds a run that goes on 90 m past its last junction, also when a made-up join leads on from the end', () => {
    for (const join of [false, true]) {
      const [e, ...rest] = runEnds(made(90, { join }));
      expect(rest).toEqual([]);
      expect(e).toMatchObject({ osm: 2, name: 'Side', at: [90, 200] });
      expect(e.m).toBeGreaterThan(75);   // counted from where it is 10 m clear of Main
      expect(e.m).toBeLessThanOrEqual(90);
    }
  });
  it('leaves a run alone that stops at the junction, just past it, far beyond it, or is hidden', () => {
    expect(runEnds(made(0))).toEqual([]);
    expect(runEnds(made(20))).toEqual([]);
    expect(runEnds(made(400))).toEqual([]);
    expect(runEnds(made(90, { hide: true }))).toEqual([]);
  });
  it('leaves an end at a lodge, at parking or among houses alone', () => {
    for (const kind of ['food', 'lodge', 'parking']) expect(runEnds({ ...made(90), pois: [{ kind, x: 120, y: 200 }] })).toEqual([]);
    const house = (x) => ({ pts: [x, 210, x + 8, 210, x + 8, 218, x, 218] });
    expect(runEnds({ ...made(90), buildings: [house(100), house(120)] })).toEqual([]);
    expect(runEnds({ ...made(90), buildings: [house(100)] })).toHaveLength(1);
  });
  it('only a new end fails: not a known one, but one that is not listed or got longer', () => {
    const found = runEnds(made(90)), m = found[0].m;
    expect(newEnds(found, [{ osm: 2, m }])).toEqual([]);
    expect(newEnds(found, [{ osm: 2, m: m - 30 }])).toHaveLength(1);
    expect(newEnds(found, [{ osm: 3, m }])).toHaveLength(1);
    expect(newEnds([...found, ...found], [{ osm: 2, m }])).toHaveLength(1);   // one entry allows one end
    expect(newEnds(found)).toHaveLength(1);
  });
});

describe('run ends: every mountain', () => {
  it('each known end has its metres and a judgement', () => {
    for (const [id, ends] of Object.entries(KNOWN)) {
      expect(LISTED, id).toContain(id);
      for (const e of ends) expect(Number.isFinite(e.osm) && e.m > 0 && JUDGED.includes(e.judged), `${id} ${e.osm}`).toBe(true);
    }
  });
  // that no map is missing where all must be there (CI) is checked in resorts.test.js
  it(`no run goes on past its last junction, other than the known ones (${ids.length} mountains on disk)`, () => {
    const fresh = [];
    for (const id of ids) {
      for (const e of newEnds(runEnds(JSON.parse(readFileSync(`public/data/${id}/resort.json`, 'utf8'))), KNOWN[id])) {
        fresh.push(`${id}: ${e.name || 'an unnamed run'} (${e.osm}) goes on ${e.m} m past its last junction`);
      }
    }
    expect(fresh).toEqual([]);
  }, 120000);
});
