# Merging the four hand-check branches: how to repeat it

Tried on 2026-12-23, locally only. The merge itself is not in this branch. It waits for the owner's yes, and goes up as
one pull request.

Tips used: main `eacff7be`, `claude/hand-check-ne2` `c324e746`, `-ne1` `d3e1ac44`, `-ny` `f27bd832`, `-aerial` `63d43e15`,
merged in that order. A branch that has moved since is merged at its new tip; then look at the new commits for clashes.

## Clashes and how each was settled

| File | Settlement |
| --- | --- |
| `tests/resorts.test.js` | main's file. ne1's "neighbour:" exception goes into `tests/resort-maps.js` (patch below), where #653 moved the test |
| `tools/official/las-lenas.json` | ne1's (ny's copy is main's old one) |
| `tools/official/les-7-laux.json` | ne1's (ny's copy is main's old one) |
| `tools/dev/robots.mjs` | aerial's, the stricter one |
| `tools/official/belle-neige.json` | aerial's: it is ne2's file plus Blizzard (360610273) as double black |
| `tools/official/snow-space-salzburg.json` | ne1's (it replaces Intermaps); add aerial's two `way_ratings`, `unconfirmed` and `changes` entries for the Familienabfahrt (1527793056, 120952383) |
| `tools/bulk/hand-check-priority.md` | every section of both sides kept |

The branches share old history from before main's squash, so git has more than one starting point to compare with. After
the merge, check that every file changed on one branch only is equal to that branch's file.

No ratings file, index entry or connection list is changed by two branches. The 42 files that replace Intermaps come from
the branches named in `hand-check-priority.md`.

```diff
diff --git a/tests/resort-maps.js b/tests/resort-maps.js
index f081acb8..f387b718 100644
--- a/tests/resort-maps.js
+++ b/tests/resort-maps.js
@@ -64,7 +64,10 @@ export function testMountains(part) {
           while (stack.length) for (const v of adj.get(stack.pop()) || []) if (!seen.has(v)) { seen.add(v); stack.push(v); }
           const top = new Map();
           for (const e of edges) if (e.k === 'p' && (!top.has(e.r) || nodes[e.a][2] > nodes[top.get(e.r)][2])) top.set(e.r, e.a);
-          const cut = resort.trails.filter((t) => t.ok && !t.hide && top.has(t.id) && !seen.has(top.get(t.id))).map((t) => t.name);
+          // left out: a run that starts at a neighbouring resort's lift, written down with "neighbour: ..." after a look at the map
+          const list = `tests/fixtures/connections/${entry.id}.json`;
+          const known = existsSync(list) ? JSON.parse(readFileSync(list, 'utf8')).unreachable || {} : {};
+          const cut = resort.trails.filter((t) => t.ok && !t.hide && top.has(t.id) && !seen.has(top.get(t.id)) && !known[t.name]?.startsWith('neighbour:')).map((t) => t.name);
           expect(cut).toEqual([]);
         }
         // existence check (tools/verify_exists.py): every run shown is on the resort's list, confirmed by hand,
```

## Maps that wait for this merge

The pull request's checks read the live maps, so they stay red until these maps are live. Once they are live, main's own
checks fail until the merge: push and merge directly after each other.

- In `preview/data` (36): bansko, blafjoll, brigels-waltensburg-andiast-brigels-walt, brimacombe, brunni-holzegg-rotenflue, burchen-torbel, coronet-peak, eaglecrest, espace-cambre-d-aze, estacio-d-esqui-i-muntanya-vallter-2000, forni-di-sopra, gerardmer, glencoe-mountain, gubaha, hafjell, hemavan, heuberg-arena-walmendingerhorn, hochkossen-unterberghorn, hornerbahn-bolsterlang, kiroro, kittelfjall, las-araucarias-formerly-llaima, le-semnoz, leukerbad-torrent, meiringen-hasliberg, montcalm, mount-kato, norefjell, oc-bjelasnica-zoi-84, planai-hochwurzen, resort-leningrad, roc-d-enfer, selwyn-snow, shymbulak, skiarena-steibis, yongpyong.
- Only in `preview/saved` (5), to be copied to `preview/data` first: brandnertal-brand-burserberg, furano, kals-matrei,
  resort-hebei-504760, szczyrk-mountain.
- Do not push the `preview/saved` copies of brixen-plose-plose-di-bressanone-brixen, cima-piazzi-san-colombano,
  le-valinouet and madarao-kogen-mountain: live is the same rebuild with runs made harder since.
- After any later correction of a live map, compare its waiting copy with live again before the push.

Since 2026-12-23 `preview/saved` holds the right build of all 41 as well (bansko, espace-cambre-d-aze, gubaha, hafjell and
roc-d-enfer were copied over their older saved builds; checked by build number).

Settled: Brandnertal's lower 866 m of the old Lorenzital line (way 20031693513) is blue. The tourist office's winter folder
2026-27 (made 2026-10-22) shows ski route 9 ending where it meets blue 25; only blue 25 runs on to Parpfienz, past the
Tannlegerlift. On our map 25 meets the line at 2,619 m and the piece starts at 2,733 m. The status page lists 9 down to the
Tannlegerlift and 25 to the Dorfbahn, so both numbers belong to the first 526 m, and the resort's drawing there is blue.

## To apply in the merge itself

- `python3 tools/bulk/merge_sources.py`, once, in the merged tree: puts the resorts' own sources, instead of skimap.org
  copies, on Gran Bajada (las-araucarias-formerly-llaima) and on Brandnertal's 122579309 and 20031693513, with the way
  numbers `check_easier.py` asks for. Tried on the merged tree: both maps then pass `check_easier.py push`.
- `git rm tools/bulk/merge_sources.py` in the same merge.
- The branch changed after the rehearsal below: `tools/check_easier.py`, `tools/dev/robots.mjs` with their tests,
  `docs/TRAIL_RATINGS.md`, and the ratings files of tignes-val-disere, beaver-creek-arrowhead-mountain and
  les-deux-alpes. ne2 has newer commits too. Merge and test again before the pull request.

## Result

With the waiting maps in place: lint clean, 2709 tests passed, 1 skipped (Kals-Matrei's rebuild tested separately
afterwards, passed). Only the 293 mountains the branches touch were on disk.
