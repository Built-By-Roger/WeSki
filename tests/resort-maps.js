// The test of every built mountain's map. It is most of the test time, and vitest runs different files side by side but
// the tests in one file one after another, so the mountains are shared out over PARTS files (resorts-part1.test.js and
// on), which hold nothing but testMountains(<their number>). resorts.test.js checks that none is left out.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { loadResort } from './helpers.js';
import { Router, notForSkiers } from '../src/routing.js';
import { lineLength, pointAlong } from '../src/geo.js';

export const PARTS = 6;

// metres uphill that still count as a level way to a run
const LEVEL_CLIMB = 2;

/** The mountains of the list that part 1 to PARTS tests: every PARTS-th one, so big and small ones are mixed. */
export const mountainsIn = (part, list) => list.filter((_, i) => i % PARTS === part - 1);

export function testMountains(part) {
  const index = JSON.parse(readFileSync('public/data/index.json', 'utf8'));
  // resorts kept in R2 are only checked where they have been downloaded (node tools/maps_r2.mjs pull --all)
  const onDisk = mountainsIn(part, index.filter((e) => existsSync(`public/data/${e.id}/resort.json`)));
  describe(`every built resort, part ${part} of ${PARTS}`, () => {
    // a part with no mountain on disk (a laptop without the maps) still needs a test, or vitest fails the file
    if (!onDisk.length) it.skip('no mountain of this part is on disk', () => {});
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
        // The card counts the lifts the app shows (tools/shown_counts.py, #817). A lift that the config leaves out
        // (drop_ways) is off the card in the same change, also while its map still waits. Either number is right for a
        // lift hidden on the live map before that change is merged, and for a run and a lift with one name in "hide".
        const config = existsSync(`tools/resorts/${entry.id}.json`) ? JSON.parse(readFileSync(`tools/resorts/${entry.id}.json`, 'utf8')) : {};
        const left = resort.lifts.filter((l) => !(config.drop_ways || {})[l.osm]), named = (l) => l.name in (off.hide || {});
        const card = `${entry.id}: the lifts on its card (python3 tools/shown_counts.py ${entry.id})`;
        expect(entry.lifts, card).toBeGreaterThanOrEqual(left.filter((l) => !l.hide && !named(l)).length);
        expect(entry.lifts, card).toBeLessThanOrEqual(left.filter((l) => !l.hide || (!named(l) && !/private/.test(l.hide))).length);
        // the index's summit point lands inside this resort's map at about the stated elevation
        const [x, y] = geo.toLocal(entry.lat, entry.lon);
        expect(geo.inBounds(x, y)).toBe(true);
        expect(Math.abs(geo.elev(x, y) - entry.top)).toBeLessThan(40);
        // and a skier can get up there: nothing hidden or left off the resort's map holds the height, unless it is
        // closed for one winter only (#812, the rule of tools/summit.py)
        const oneWinter = /(only|for) (for )?(this|the) winter|winter( \(?20\d\d-\d\d\)?)? only|bring it back/i;
        const reached = [...resort.trails, ...resort.lifts].filter((t) => !t.unof && (!t.hide || oneWinter.test(t.hide)));
        expect(entry.top - Math.max(...reached.map((t) => t.top)), `${entry.id}: rebuild the resort index`).toBeLessThan(25);
        const router = new Router(resort, geo), all = { maxDiff: 3, closed: new Set() };
        // lifts that really do stand alone (a village beginner tow) are listed in the resort data
        // hidden lifts are not shown or routed to, and tubing or toboggan lifts are never ridden (#662)
        const lone = [...(resort.isolated || []), ...resort.lifts.flatMap((l, i) => (l.hide || notForSkiers(l) ? [i] : []))];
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
        // a skier, friend or pin on a join that directions leave out for the skier's limit still gets a way (#657) wherever there
        // is one from its lower end, or to its upper end; and skiing down the join is never without the warning
        const hub = { node: ends[0]?.n }, wrong = [];
        for (const e of router.edges) for (const maxDiff of ends.length && e.k === 'x' && e.jp ? [0, 1, 2] : []) {
          const o = { maxDiff, closed: new Set() };
          if (router.leg(e, false, e.len, o)) continue;
          const [x, y] = pointAlong(e.pts, lineLength(e.pts) / 2), on = { x, y };
          if (router.edges[router.snap(x, y).e] !== e) continue;   // a run crosses it there: the skier is on that run
          const off = router.route(on, hub, o), to = router.route(hub, on, o), untold = (s) => s.kind === 'join' && !s.over && Math.min(router.joinLevelOf(e, false, true), router.joinLevelOf(e, true, true)) > maxDiff;
          if (off.ok ? untold(off.steps[0]) : router.route({ node: e.b }, hub, o).ok) wrong.push(`from ${x}, ${y} at ${maxDiff}`);
          if (to.ok ? untold(to.steps.at(-1)) : router.route(hub, { node: e.a }, o).ok) wrong.push(`to ${x}, ${y} at ${maxDiff}`);
        }
        expect(wrong).toEqual([]);
        // every run confirmed against the resort's own list can be reached: its top is on the lift network. Hidden runs and
        // hidden lifts do not count, because directions never use them
        {
          const { nodes, edges } = resort.graph, adj = new Map();
          const hidden = (e) => (e.k === 'p' && resort.trails[e.r]?.hide) || (e.k === 'l' && resort.lifts[e.r]?.hide);
          const link = (a, b) => { if (!adj.has(a)) adj.set(a, []); adj.get(a).push(b); };
          for (const e of edges) if (!hidden(e)) { link(e.a, e.b); if (e.bi) link(e.b, e.a); }
          const seen = new Set(edges.filter((e) => e.k === 'l' && !hidden(e)).flatMap((e) => (e.bi ? [e.a, e.b] : [e.b])));
          const lifts = [...seen], stack = [...seen];
          while (stack.length) for (const v of adj.get(stack.pop()) || []) if (!seen.has(v)) { seen.add(v); stack.push(v); }
          const top = new Map();
          for (const e of edges) if (e.k === 'p' && (!top.has(e.r) || nodes[e.a][2] > nodes[top.get(e.r)][2])) top.set(e.r, e.a);
          // left out: a run that starts at a neighbouring resort's lift, written down with "neighbour: ..." after a look at the map,
          // and one we know no way to ("no way: ..."): it is drawn, and directions say there is none.
          // A run reached only by going uphill needs "climb: ...", and directions must really find that way
          const list = `tests/fixtures/connections/${entry.id}.json`;
          const known = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')).unreachable || {} : {};
          const way = (to, tol, most) => lifts.some((n) => {
            const r = router.route({ node: n }, { node: to }, { ...all, tol });
            return r.ok && r.climb <= most;
          });
          const cut = resort.trails.filter((t, i) => {
            // an unnamed run goes by the name tools/check_connections.py gives it
            const why = known[t.name || `(unnamed run ${i})`] || '';
            if (!t.ok || t.hide || !top.has(t.id) || seen.has(top.get(t.id)) || /^(neighbour|no way):/.test(why)) return false;
            return why.startsWith('climb:') ? !way(top.get(t.id), 'high', Infinity) : !way(top.get(t.id), 'normal', LEVEL_CLIMB);
          }).map((t) => t.name);
          expect(cut).toEqual([]);
        }
        // existence check (tools/verify_exists.py): every run shown is on the resort's list, confirmed by hand,
        // or a linking piece; anything hidden says why
        expect(resort.sources.checked).toBeTruthy();
        for (const t of resort.trails) if (t.hide) expect(typeof t.hide).toBe('string');
        for (const l of resort.lifts) if (l.hide) expect(typeof l.hide).toBe('string');
        // a run's colour and the level directions use belong together (tools/check_easier.py signs_apart); a black run may
        // keep the expert level
        if (resort.scheme) expect(resort.trails.filter((t) => !t.hide && t.c != null && t.d !== [0, 0, 1, 2, 3][t.c] && !(t.d === 3 && t.c === 3)).map((t) => `${t.name} (${t.osm})`)).toEqual([]);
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
}
