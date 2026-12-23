# Merging the four hand-check branches: how to repeat it

Tried on 2026-12-23, locally only. The merge itself is not in this branch. It waits for the owner's yes, and goes up as
one pull request.

Tips used in the second rehearsal (2026-12-23, 05:40 to 07:00 UTC): main `eacff7be6`, `claude/hand-check-ne2` `b9d568b19`,
`-ne1` `d3e1ac449`, `-ny` `f27bd832a`, `-aerial` `e98418c23`, merged in that order. A branch that has moved since is merged
at its new tip; then look at the new commits for clashes. This copy of the page (`claude/hand-check-ne2`) is newer than the
one on `claude/hand-check-aerial`: keep this one.

## Clashes and how each was settled

| File | Settlement |
| --- | --- |
| `tests/resorts.test.js` | main's file. ne1's "neighbour:" exception goes into `tests/resort-maps.js` (patch below), where #653 moved the test |
| `tools/official/las-lenas.json` | ne1's (ny's copy is main's old one) |
| `tools/official/les-7-laux.json` | ne1's (ny's copy is main's old one) |
| `tools/dev/robots.mjs` | aerial's, the stricter one |
| `tools/official/belle-neige.json` | aerial's: it is ne2's file plus Blizzard (360610273) as double black |
| `tools/official/snow-space-salzburg.json` | ne1's (it replaces Intermaps); add aerial's two `way_ratings`, `unconfirmed` and `changes` entries for the Familienabfahrt (1527793056, 120952383) |
| `tools/official/vallee-bleue.json` | aerial's (it read the hill's own map of 2025; ne2 only noted that no source was found) |
| `tools/official/zao-onsen.json` | aerial's, plus ne2's `way_ratings` and their note |
| `tools/bulk/merge-hand-checks.md` | ne2's |
| `tools/bulk/hand-check-priority.md` | every section of both sides kept |

The branches share old history from before main's squash, so git has more than one starting point to compare with. After
the merge, check that every file changed on one branch only is equal to that branch's file.

No other ratings file, index entry or connection list needs a choice; git joins the rest by itself (checked: every file
changed on one branch only equals that branch's file). The 42 files that replace Intermaps come from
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

- Forty-two maps; the builds are in the table in `hand-check-priority.md`. In `preview/data` (37): cranmore-mountain, bansko, blafjoll, brigels-waltensburg-andiast-brigels-walt, brimacombe, brunni-holzegg-rotenflue, burchen-torbel, coronet-peak, eaglecrest, espace-cambre-d-aze, estacio-d-esqui-i-muntanya-vallter-2000, forni-di-sopra, gerardmer, glencoe-mountain, gubaha, hafjell, hemavan, heuberg-arena-walmendingerhorn, hochkossen-unterberghorn, hornerbahn-bolsterlang, kiroro, kittelfjall, las-araucarias-formerly-llaima, le-semnoz, leukerbad-torrent, meiringen-hasliberg, montcalm, mount-kato, norefjell, oc-bjelasnica-zoi-84, planai-hochwurzen, resort-leningrad, roc-d-enfer, selwyn-snow, shymbulak, skiarena-steibis, yongpyong.
- Only in `preview/saved` (5), to be copied to `preview/data` first: brandnertal-brand-burserberg, furano, kals-matrei,
  resort-hebei-504760, szczyrk-mountain.
- Do not push the `preview/saved` copies of alta-snowbird, black-mountain (on hold), lookout-pass, nassfeld-mokrine,
  brixen-plose-plose-di-bressanone-brixen, cima-piazzi-san-colombano,
  le-valinouet and madarao-kogen-mountain: live is newer than these copies.
- After any later correction of a live map, compare its waiting copy with live again before the push.

Since 2026-12-23 `preview/saved` holds the right build of all 42 as well (bansko, espace-cambre-d-aze, gubaha, hafjell and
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
- One ratings file gets one line, so that a later rebuild cannot show the run easier than live (tried in the rehearsal,
  tests pass): `groarltal-dorfgastein.json`, `"1324991883": 4` in `keep_live`. The file says that Heimalm (1,538 m) keeps
  "ski route", but no entry holds it.

## Result of the second rehearsal

Only the mountains the branches touch were on disk, so the map tests of the others did not run.

| Tree | Lint | Tests |
| --- | --- | --- |
| live maps as they are (aerial at `919cb87b6`) | clean | 42 failed, 3098 passed, 1 skipped. All 42 are on waiting maps: 41 of the 42 fail, kals-matrei passes both ways |
| the 42 laid over them (aerial at `919cb87b6`) | same tree | 3140 passed, 1 skipped |
| the 42, aerial at `e98418c23`, live maps of 06:20 UTC, Heimalm's line added | clean | 3232 passed, 1 skipped |

### 1. Does a later rebuild undo a live correction?

The 486 maps changed on live since 2026-12-21 22:00 UTC were taken, which includes the 122. For 451 of them an older copy
was at hand: 540 runs on 163 maps are harder on live than in an older copy. The merged files hold them all except:

- nassfeld-mokrine, Bobo-Skiweg Tressdorfer Alm (31112864): no fix needed. The config cuts it, the lower 131 m stay red and
  the rest is the resort's blue 46. At the rebuild that needs a `changes` entry (number 16 in `rebuild-queue.md`).
- brandnertal, coronet-peak, roc-d-enfer, yongpyong: the accepted easier pieces in part 3.
- madarao-kogen-mountain, 12 runs: black on both; only the inner level differs (3 on live, 2 after a rebuild).

black-mountain's four double blacks look open by name, but the config renames them (The Goose, Black Hole) and the file
has both as double black. For the other 35 maps there was no older copy; there only the file was compared with live, and
the easier ones are al-skisenter Svartebergløypa and Kuleløypa (ski route on live, black on the list) and
porcupine-mountains Cut-Over (black on live, blue in both sources), all noted in their files.

Over all maps, 153 runs are easier in the file than on live, most of them from older builds. `check_easier.py push` stops
such a run at a rebuild unless `changes` names it with a source.
No run is harder in the file than on live except the three of resort-hebei-504760, which its waiting map brings.

### 2. The index

1,346 entries, none added or removed. `lifts` and `checked` match in every entry, against live or, for the 42, the waiting
map. Not asked for, and already so on main: the number of runs (`trails`) differs on 40 mountains, the map size (`ext`) on
6 (stowe's entry is smaller than its map, so map help is dropped at its edge). `tools/build_index.py` puts that right.

### 3. The 42 waiting maps against live at 06:00 UTC

`check_easier.py push <the 42> --disk`: 0 runs easier without a reason. No live correction is missing from a waiting map,
and none of the 42 needs a fix first. Everything that gets easier:

- The 19 accepted pieces listed in `hand-check-priority.md`.
- Two more that the list of 19 does not name, because the run has a new way number:
  - brandnertal, the lower 866 m of the old Lorenzital line (20031693513): ski route to blue; settled above.
  - hemavan, Viktoriafallet (way 1359398194, 893 m): ski route to red. OpenStreetMap redrew it as 1595134059, 1,769 m. The
    file has the resort's map of December 2026 and a blind second reading. `check_easier.py` does not see this one: the
    new line is mostly more than 15 m from the old.
- resort-hebei-504760: 18 runs change sign at the same level, 14 from a red piste to a blue square and 4 from a black
  piste to a black diamond, as on the resort's own map. To a skier red to blue looks easier.

Harder: resort-hebei-504760 D1, D4 and D5 (black to double black) and furano 952153903 (79 m, blue to red).

Gone: 45 lines. 42 have no name, almost all short pieces; the long one is furano 667078042, 1,810 m, green, over half of it
on the line of Rinkan, which stays. Named: hemavan Viktoriafallet (above), and in roc-d-enfer one piece each of Follys
(239 m) and La Chanterelle (191 m); both runs stay in other pieces.

New: 8 lines in hemavan (the new area at Syterliften), 2 cut pieces in brandnertal, 1 line in kals-matrei, 2 in roc-d-enfer.

Names: bansko 6 (Ski Road 1 and 1a), furano 3 (two pieces of Ladies Downhill become K3; Prince), planai 2 spellings, hemavan 1.

Lifts: cranmore's tubing carpet and kiroro's Asari No1 Lift gone, hemavan's Syterliften new, one yongpyong lift renamed.
