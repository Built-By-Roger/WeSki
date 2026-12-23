// The resort list as a whole. Each mountain's own map is tested in resorts-part1.test.js and on (resort-maps.js):
// to run them all, `npx vitest run tests/resorts`.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { loadResort, mapsMissing } from './helpers.js';
import { PARTS, mountainsIn } from './resort-maps.js';
import { Router } from '../src/routing.js';

const index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
const r2 = JSON.parse(readFileSync('public/data/r2.json', 'utf8'));

describe('every built resort', () => {
  it('lists the expected mountains', () => {
    // the 60 mountains built and checked by hand stay listed; every other config is an automatic build
    // (tools/bulk), listed unless the quality gate held it ("hold" in its config, tools/bulk/gate.py)
    const ids = index.map((r) => r.id);
    expect(ids).toEqual(expect.arrayContaining(['alta-snowbird', 'berkshire-east', 'big-sky', 'bolton-valley', 'breckenridge', 'bretton-woods', 'brundage', 'burke', 'cannon-mountain', 'catamount', 'copper-mountain', 'crystal-mountain', 'deer-valley', 'geto-kogen', 'heavenly', 'hunter-mountain', 'jackson-hole', 'jay-peak', 'keystone', 'killington', 'la-plagne', 'les-arcs', 'les-contamines', 'loon', 'magic-mountain', 'mammoth', 'mohawk-mountain', 'mount-snow', 'mount-southington', 'okemo', 'palisades-tahoe', 'park-city', 'pats-peak', 'pizol', 'powder-ridge', 'ragged', 'saalbach', 'saddleback', 'ski-sundown', 'skiwelt', 'smugglers-notch', 'snowshoe', 'solitude', 'steamboat', 'stowe', 'stratton', 'sugarbush', 'sugarloaf', 'sunday-river', 'telluride', 'tignes-val-disere', 'vail', 'val-thorens', 'wachusett', 'waterville-valley', 'whiteface', 'windham-mountain', 'winter-park', 'zermatt']));
    const configs = readdirSync('tools/resorts').filter((f) => f.endsWith('.json')).map((f) => JSON.parse(readFileSync(`tools/resorts/${f}`, 'utf8')));
    expect([...ids].sort()).toEqual(configs.filter((c) => !c.hold).map((c) => c.id).sort());
  });
  it('only advertises checked ratings when the resort list is in the repository', () => {
    const missing = index.filter((r) => r.checked && !existsSync(`tools/official/${r.id}.json`));
    expect(missing.map((r) => r.id)).toEqual([]);
  });
  // resorts kept in R2 are only checked where they have been downloaded (node tools/maps_r2.mjs pull --all)
  const onDisk = index.filter((e) => existsSync(`public/data/${e.id}/resort.json`));
  // listed, but its map is only on the preview: the owners approve it, push it (tools/maps_r2.mjs push), then remove it here
  const NOT_UPLOADED = {};
  it('the maps are downloaded, so every mountain is tested (#321)', () => {
    const listed = index.map((e) => e.id).filter((id) => !(id in NOT_UPLOADED));
    const notice = mapsMissing(listed, new Set(onDisk.map((e) => e.id)), new Set(r2.ids));
    if (notice) console.warn(`\n*** ${notice} ***\n`);
  });
  it('missing maps fail in CI and only warn on a laptop or with WESKI_NO_MAPS=1', () => {
    const inR2 = new Set(['a', 'b']);
    expect(() => mapsMissing(['a', 'b', 'git'], new Set(['git']), inR2, { CI: 'true' })).toThrow('maps not downloaded: run node tools/maps_r2.mjs pull --all. 2 of 3 mountains are not on disk (a, b). Set WESKI_NO_MAPS=1');
    expect(mapsMissing(['a', 'git'], new Set(['git']), inR2, { CI: 'true', WESKI_NO_MAPS: '1' })).toMatch(/NOT tested/);
    expect(mapsMissing(['a', 'git'], new Set(['git']), inR2, {})).toMatch(/NOT tested/);
    expect(mapsMissing(['a', 'b', 'git'], new Set(['a', 'b', 'git']), inR2, { CI: 'true' })).toBe(null);
  });
  it('a listed mountain neither in git nor in r2.json fails in CI, even with WESKI_NO_MAPS=1', () => {
    const inR2 = new Set(['a']);
    expect(() => mapsMissing(['a', 'lost'], new Set(['a']), inR2, { CI: 'true' })).toThrow('so never tested: lost');
    expect(() => mapsMissing(['a', 'lost'], new Set(), inR2, { CI: 'true', WESKI_NO_MAPS: '1' })).toThrow('so never tested: lost');
    expect(mapsMissing(['a', 'lost'], new Set(['a']), inR2, {})).toMatch(/NOT tested/);
  });
  it('NOT_UPLOADED only names listed mountains still missing from r2.json', () => {
    for (const id of Object.keys(NOT_UPLOADED)) {
      expect(index.some((e) => e.id === id)).toBe(true);
      expect(r2.ids).not.toContain(id);
    }
  });
  it('every mountain is in exactly one part, and every part has its test file (tests/resort-maps.js)', () => {
    const parts = Array.from({ length: PARTS }, (_, i) => mountainsIn(i + 1, index));
    expect(parts.flat().map((e) => e.id).sort()).toEqual(index.map((e) => e.id).sort());
    const files = readdirSync('tests').filter((f) => /^resorts-part\d+\.test\.js$/.test(f)).sort();
    expect(files).toEqual(parts.map((_, i) => `resorts-part${i + 1}.test.js`).sort());
    for (const i of parts.keys()) expect(readFileSync(`tests/resorts-part${i + 1}.test.js`, 'utf8')).toMatch(new RegExp(`^testMountains\\(${i + 1}\\);$`, 'm'));
  });
});

describe('existence check', () => {
  // like the other map tests, it needs the map downloaded from R2 (node tools/maps_r2.mjs pull --all)
  it.skipIf(!existsSync('public/data/sunday-river/resort.json'))('Sunday River: the Merrill Hill II chair and the runs not on the resort map are hidden', () => {
    const { resort } = loadResort('sunday-river');
    expect(resort.lifts.find((l) => l.name === 'Merrill Hill II').hide).toBeTruthy();
    expect(resort.lifts.find((l) => l.name === 'Merrill Hill Triple').hide).toBeFalsy();
    expect(resort.trails.find((t) => t.name === 'Brilliant').hide).toBeTruthy();
    expect(resort.trails.find((t) => t.osm === 1259470011).hide).toBeTruthy();
    for (const n of ['Spectra', 'Prism', 'Double Refraction']) expect(resort.trails.find((t) => t.name === n).hide).toBeFalsy();
    const router = new Router(resort);
    const hidden = new Set(resort.trails.flatMap((t, i) => (t.hide ? [i] : [])));
    expect(router.edges.some((e) => e.k === 'p' && hidden.has(e.r))).toBe(false);
  });
});
