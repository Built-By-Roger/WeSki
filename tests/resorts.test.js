import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { loadResort, mapsMissing } from './helpers.js';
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
  for (const entry of onDisk) {
    // big areas (Courchevel – Méribel, Tignes) take several seconds on a busy machine. Vitest 2 never stopped a
    // test that runs without pausing; newer Vitest does at 5 s, so these get 60 s.
    it(`${entry.name}: data is sane and every lift end can be reached from every other`, { timeout: 60000 }, () => {
      const { resort, geo } = loadResort(entry.id);
      expect(resort.id).toBe(entry.id);
      // The picker and the downloaded map must agree, even after several ratings batches merge.
      expect(entry.checked, `${entry.id}: rebuild the resort index`).toBe(Boolean(resort.sources.ratings));
      // a small hill whose own complete list has 7 runs or fewer shows them all (tools/bulk/gate.py small_hill_runs)
      const off = existsSync(`tools/official/${entry.id}.json`) ? JSON.parse(readFileSync(`tools/official/${entry.id}.json`, 'utf8')) : {};
      const listed = new Set([...Object.keys(off.runs || {}), ...Object.keys(off.confirm || {})]);
      const small = listed.size > 0 && listed.size <= 7 && [...listed].every((n) => resort.trails.some((t) => t.name === n));
      expect(resort.trails.length).toBeGreaterThan(small ? listed.size - 1 : entry.trails <= 30 ? 7 : 30);
      expect(resort.lifts.length).toBe(entry.lifts);
      // the index's summit point lands inside this resort's map at about the stated elevation
      const [x, y] = geo.toLocal(entry.lat, entry.lon);
      expect(geo.inBounds(x, y)).toBe(true);
      expect(Math.abs(geo.elev(x, y) - entry.top)).toBeLessThan(40);
      const router = new Router(resort, geo), all = { maxDiff: 3, closed: new Set() };
      // lifts that really do stand alone (a village beginner tow) are listed in the resort data
      const lone = [...(resort.isolated || []), ...resort.lifts.flatMap((l, i) => (l.hide ? [i] : []))]; // hidden lifts are not shown or routed to
      const alone = new Set(lone.flatMap((i) => [`${resort.lifts[i].name} (base)`, `${resort.lifts[i].name} (top)`]));
      const ends = resort.pois.filter((p) => (p.kind === 'lift' || p.kind === 'lifttop') && !alone.has(p.name));
      const bad = [];
      // Small resorts: every pair. Big ones (hundreds of lift ends): every end to and from two
      // hubs, which proves the same thing in a fraction of the time.
      if (ends.length <= 40) {
        for (const a of ends) for (const b of ends) if (a !== b && !router.route({ node: a.n }, { node: b.n }, all).ok) bad.push(`${a.name} -> ${b.name}`);
      } else {
        for (const hub of [ends[0], ends[ends.length >> 1]]) for (const e of ends) {
          if (e === hub) continue;
          if (!router.route({ node: hub.n }, { node: e.n }, all).ok) bad.push(`${hub.name} -> ${e.name}`);
          if (!router.route({ node: e.n }, { node: hub.n }, all).ok) bad.push(`${e.name} -> ${hub.name}`);
        }
      }
      expect(bad).toEqual([]);
      // every run confirmed against the resort's own list can be reached: its top is on the lift network
      {
        const { nodes, edges } = resort.graph, adj = new Map();
        const link = (a, b) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push(b); };
        for (const e of edges) { link(e.a, e.b); if (e.bi) link(e.b, e.a); }
        const seen = new Set(edges.filter((e) => e.k === 'l').flatMap((e) => (e.bi ? [e.a, e.b] : [e.b])));
        const stack = [...seen];
        while (stack.length) for (const v of adj.get(stack.pop()) || []) if (!seen.has(v)) { seen.add(v); stack.push(v); }
        const top = new Map();
        for (const e of edges) if (e.k === 'p' && (!top.has(e.r) || nodes[e.a][2] > nodes[top.get(e.r)][2])) top.set(e.r, e.a);
        // left out: a run that starts at a neighbouring resort's lift, written down with "neighbour: ..." after a look at the map
        const list = `tests/fixtures/connections/${entry.id}.json`;
        const known = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')).unreachable || {} : {};
        const cut = resort.trails.filter((t) => t.ok && !t.hide && top.has(t.id) && !seen.has(top.get(t.id)) && !known[t.name]?.startsWith('neighbour:')).map((t) => t.name);
        expect(cut).toEqual([]);
      }
      // existence check (tools/verify_exists.py): every run shown is on the resort's list, confirmed by hand,
      // or a linking piece; anything hidden says why
      expect(resort.sources.checked).toBeTruthy();
      for (const t of resort.trails) if (t.hide) expect(typeof t.hide).toBe('string');
      for (const l of resort.lifts) if (l.hide) expect(typeof l.hide).toBe('string');
      // no run is drawn in an easier colour than the level directions use (tools/official_ratings.py LEVEL_COLOUR)
      if (resort.scheme) expect(resort.trails.filter((t) => t.c < [0, 2, 3, 3][t.d]).map((t) => `${t.name} (${t.osm})`)).toEqual([]);
      // zones: only known kinds, with geometry inside the map
      const kinds = ['slow', 'family', 'race', 'park', 'extreme', 'free'];
      for (const t of resort.trails) if (t.z) expect(kinds).toContain(t.z);
      for (const z of [...(resort.zones || []), ...resort.parks]) {
        if (z.kind) expect(['learn', 'sled', 'race']).toContain(z.kind);
        expect(z.name).toBeTruthy();
        expect(z.pts.length).toBeGreaterThanOrEqual(4);
        expect(geo.inBounds(z.pts[0], z.pts[1])).toBe(true);
      }
      for (const e of resort.graph.edges) if (e.k === 'l' && !e.bi) expect(resort.graph.nodes[e.b][2]).toBeGreaterThan(resort.graph.nodes[e.a][2]);
    });
  }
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
