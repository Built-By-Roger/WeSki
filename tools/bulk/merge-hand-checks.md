# Merging the four hand-check branches: how to repeat it

Tried on 2026-12-23, locally only. The merge itself is not in this branch. It waits for the owner's yes, and goes up as
one pull request.

Tips of the last run (2026-12-23): main `eacff7be6`, `claude/hand-check-ne2` `16e1e5a8e` plus the script, `-ne1`
`d3e1ac449`, `-ny` `f27bd832a`, `-aerial` `251d35d0c`, merged in that order. This copy of the page (`claude/hand-check-ne2`) is newer than the
one on `claude/hand-check-aerial`: keep this one.

## The script

`python3 tools/bulk/do_merge.py <new folder> --branch <name> --data <folder with the maps>`, run from a checkout of
`claude/hand-check-ne2`, goes from the newest origin/main to the finished local branch without hand work. It merges the four
branches, settles the clashes below, makes the additions below, checks the result, runs lint and, with `--data`, all tests.
It never pushes. About 10 seconds without the tests, 90 seconds with them; downloading the maps comes before that (about 20
minutes for 510 live maps, then the 42 waiting ones laid over them).

With `--main <ref>` it starts from a local ref instead of `origin/main`: for a rehearsal with the closed-runs branch already merged,
the order it will really happen in. The partial-ratings fix is on main since #672, and the clashes were looked at again on that main.
A file in which a branch only holds an older version of main's keeps main's newer one.
It stops at a clash that is not in `do_merge.json`, and when a branch has changed one of the files settled there since it was
looked at. Both stops were tried. The merged tree does not hold the script, its list or `merge_sources.py`.

## Clashes and how each was settled

| File | Settlement |
| --- | --- |
| `tests/resorts.test.js` | main's file; #653 moved the map tests to `tests/resort-maps.js` |
| `tests/resort-maps.js` | ne1's: main's plus the written exceptions "neighbour:" and "no way:" |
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

## Maps that wait for this merge

The pull request's checks read the live maps, so they stay red until these maps are live. Once they are live, main's own
checks fail until the merge: push and merge directly after each other.

- Forty-two maps; the builds are in the table in `hand-check-priority.md`. Where each one is stored: the table, which is kept up to date (Kittelfjäll, for one, is now `055de5f3fa6b` in `preview/saved`). First written down in `preview/data` (35): cranmore-mountain, bansko, blafjoll, brigels-waltensburg-andiast-brigels-walt, brimacombe, brunni-holzegg-rotenflue, burchen-torbel, coronet-peak, eaglecrest, espace-cambre-d-aze, estacio-d-esqui-i-muntanya-vallter-2000, forni-di-sopra, gerardmer, glencoe-mountain, gubaha, hafjell, hemavan, heuberg-arena-walmendingerhorn, hochkossen-unterberghorn, hornerbahn-bolsterlang, kiroro, las-araucarias-formerly-llaima, le-semnoz, leukerbad-torrent, meiringen-hasliberg, montcalm, mount-kato, norefjell, oc-bjelasnica-zoi-84, resort-leningrad, roc-d-enfer, selwyn-snow, shymbulak, skiarena-steibis, yongpyong.
- Only in `preview/saved` (6), to be copied to `preview/data` first: brandnertal-brand-burserberg, furano, kals-matrei,
  planai-hochwurzen (`preview/data` holds the corrected live map meanwhile; the build before the correction is kept in
  `preview/saved/planai-hochwurzen-cfe29741775e` until the new one is checked),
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

## Added in the merge itself (the script does it)

- `merge_sources.py`: the resorts' own sources, instead of skimap.org copies, on Gran Bajada
  (las-araucarias-formerly-llaima) and on Brandnertal's 122579309 and 20031693513.
- The 71 pins on 17 mountains from the last table of `easier-at-rebuild.md`, Heimalm (groarltal-dorfgastein) among them.
- The 12 runs of the table before it, easier in the file than on live with no entry that allows it:

| Mountain | Run | In the merge |
| --- | --- | --- |
| brandnertal | 20031693513, 122579309 | may become blue; sources from `merge_sources.py` |
| hemavan | Viktoriafallet 1359398194 | may become red: the map of December 2026 and the resort's news of December 2026 ("den två kilometer långa röda nedfarten Victoriafallet"). ne1's entry said "to 1", which is blue; corrected to red |
| nassfeld-mokrine | 31112864, upper part | may become blue: the resort's list and panorama |
| nassfeld-mokrine | 20031112864, last 131 m | stays red. The file had the way number a digit short (2031112864), so a rebuild would have made it blue |
| harghita | Miklós 901088597 | may become red: the resort's list and map |
| hakuba-happo-one | 454576762, 454576763, 822608906, 822608907 | black as on live; only the inner level differs |
| asarigawa-onsen | Purple 506717450 | held black: no permission written down |
| obergurgl-hochgurgl | 20508236939 | held black: black to blue is two levels and there is one source, the 2026/27 map |

After this, `easier_at_rebuild.py` finds no run on any of the 1,086 mountains with a ratings file that a rebuild would make
easier without a reason; 140 runs have a permission with a source.

## Result of the second rehearsal

Only the mountains the branches touch were on disk, so the map tests of the others did not run.

| Tree | Lint | Tests |
| --- | --- | --- |
| live maps as they are (aerial at `919cb87b6`) | clean | 42 failed, 3098 passed, 1 skipped. All 42 are on waiting maps: 41 of the 42 fail, kals-matrei passes both ways |
| the 42 laid over them (aerial at `919cb87b6`) | same tree | 3140 passed, 1 skipped |
| the 42, aerial at `e98418c23`, live maps of 06:20 UTC, Heimalm's line added | clean | 3232 passed, 1 skipped |
| the script's own tree, aerial at `251d35d0c` | clean | 3232 passed, 1 skipped; 86 Python tests pass |

### Two more waiting maps, 18:50 UTC

Wolf Creek `367d76137149` (on live `ecde69c5b8ee`) and Powder Mountain `d71429983cbf` (on live `c000fdf4112b`; it replaced `6429436967f7`, which differed only in Sun Catcher's guess mark and a source text), both ne1's, go live
with the merge and not before: they need ne1's line in `tests/resort-maps.js` and its "no way: ..." notes. That makes 46 waiting
maps. Compared with live on every field: only made-up joins hidden or replaced, no rating changed. Four runs lose their only way
on purpose: Peak Chutes, Step Bowl, Y Chute and K2. Rehearsal with ne1 `c17ba4835`, ny `5ed0e4977` and aerial `f5b46c385`: lint
clean, 1,345 maps, 4,864 tests passed.

Added at 19:10 UTC, number 47: Snowbasin `517da7304c7b` (on live `5e06e8596db9`), ny's. It takes out the made-up join to the top of
Mt. Ogden Bowl, which then has no way on purpose. It needs ne1's line in `tests/resort-maps.js` and the note in ny's
`tests/fixtures/connections/snowbasin.json`. The rehearsal below includes it.

### Rehearsal of 2026-12-23, 19:20 UTC, with 47 waiting maps

Main `b06408e6a` with the closed-runs branch in front, ne2 `476aa2178`, ne1 `ff60c5b22`, ny `616fb553d`, aerial `766ca6807`. With
Snowbasin `517da7304c7b`, Powder Mountain `d71429983cbf`, today's live Camelback and the four corrected copies of Winter Park,
Bluewood, Banff Sunshine and Mt. Rose. 1,345 maps on disk: 162 test files, 4,864 tests passed, none failed; lint clean; 575 ratings
files, nothing easier without a source; the rebuild check shows only the 3 known mountains. Nothing was pushed.

What each waiting map changes for skiers, in plain words: `waiting-maps-owner.md`.

### Rehearsal of 2026-12-23, 18:40 UTC, with every live map

Main `b06408e6a` with the closed-runs branch (`cda068fb9`) in front, ne1 `587758c39`, ny `1395bfd67`, aerial `f5b46c385`. This time all 1,345
mountains of the index were on disk: today's live maps, the 44 waiting ones over them (Kittelfjäll as `055de5f3fa6b`), and the
closed-runs copies of Whistler and Mount Hotham. Lint is clean, 4,864 tests passed, none failed or skipped. Found and settled on the way:

- **A permission taken back stays out.** ne1 set four Mount Washington runs back to double black and removed their "changes" entries;
  aerial added three other entries. The script keeps what either side added and leaves out what either side removed.
- **Nothing easier than on any branch** (`never_easier`, new): the script stops at a rating that is easier in the merge than on one of the four
  branches, at a rating a branch added that got lost, and at a permission that came back, unless "changes" has a source for it or the
  script's list `EASIER` says why. It prints what it lets through: 13 entries on 10 mountains.
- **Rebuild check on every map** (`rebuild_check`, new, with `--data`): runs `easier_at_rebuild.py` on the merged tree. It found Kranjska Gora's
  1169192057, raised to black as a guess on live, where an older pin would have made it red again. The pin now follows the raise.
- **Two tests got in each other's way.** Main's `partial-ratings.test.js` writes a file into `tools/official` for a moment while ny's
  `verify-exists.test.js` reads that folder. ny's test now leaves out files starting with `zz-`.
- `tests/resort-maps.js` is now ne1's file: main's plus the exceptions "neighbour:" and "no way:".

### 1. Does a later rebuild undo a live correction?

The 486 maps changed on live since 2026-12-21 22:00 UTC were taken, which includes the 122. For 451 of them an older copy
was at hand: 540 runs on 163 maps are harder on live than in an older copy. The merged files hold them all except:

- nassfeld-mokrine, Bobo-Skiweg Tressdorfer Alm (31112864): no fix needed. The config cuts it, the lower 131 m stay red and
  the rest is the resort's blue 46. The merge adds the entry that allows it.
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
    file has the resort's map of December 2026 and a blind second reading, and the resort's news calls it a new red run. `check_easier.py` does not see this one: the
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
