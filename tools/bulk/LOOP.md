# Mountain loop (owner's standing request, 2026-12-13)

"Keep adding new mountains until I tell you to stop. Prioritize by which mountains will help get the app the most usage."
An hourly scheduled task ("Keep adding mountains") wakes this session to carry on. If this file is gone (new
container), rebuild the state from main: tools/bulk/batch-*.md and the index.

Each batch: pick by the owner's score (docs/ADDING_MOUNTAINS.md "Choosing which mountains"), build with
tools/bulk/run_batch.py, gate, full tests, PR, merge once checks pass (owners' approval for score-picked batches),
confirm the deploy, then the next batch. Stop and report if a usage limit passes 60% or the queue runs dry.

## Batches
- batch-3 (approved list, 2026-12-13): butternut, greek-peak-mountain, pleasant-mountain, shawnee-mountain,
  bear-creek-mountain-slopes, montage-mountain, west-mountain, buttermilk, boreal-mountain, hidden-valley-missouri,
  lee-canyon, les-portes-du-soleil, hakuba-happo-one, lech-zurs, cortina-d-ampezzo, laax. Status: building.

## Queue (next, by score)
To be ranked after batch 3 starts.

## Phase plan (owner, 2026-12-13 afternoon)
1. Worldwide queue stops at overall rank 500: lane A through `stade-de-neige-du-col-du-feu` (line 169), lane B through
   `solan` (line 169), lane C through `lucivna` (line 167). Nothing after those is built.
2. Then, in parallel (all to the PREVIEW only, nothing live without merge review):
   - Lane A: hand-fix held big names, one `claude/fix-<id>` branch each: Engelberg, Mürren, Pal-Arinsal, San Martino,
     Madonna di Campiglio, Pra-Loup, Cerler, Kühtai, Pitztal, Stoos, Sörenberg (plus Brauneck, Seefeld, Shiga Kōgen as one).
   - Lane B: map squares for the 49 maps with cells of 15 m or more (needs 10 m terrain; skip and list where none).
     Built on top of `claude/map-squares`; the owner is testing that on the preview first.
   - Lane C: official ratings for the most-visited automatic mountains (`claude/ratings-<n>`).
3. Then a quality pass over every mountain: check_connections, check_downhill, whole_check, reports; fix what they find.
Merges: fix and ratings branches are map changes (preview first, then merge like batches). Squares wait for the
owner's verdict on the Courchevel–Méribel preview.

## Rule (owner, 2026-12-13 night)
Hold any mountain that needs the owner's decision and carry on with the good ones. Questions never stop the pipeline:
write them below and keep going. The owner reads this in the morning.

## Questions for the owner
Answered 2026-12-13 ~12:20:
- Names: show the English/Latin-letter name first and the local name underneath (app change, coordinator).
- Gulmarg: build it with both names (Gulmarg, then the local name), region Jammu and Kashmir, India (lane C).
- Masikryong (North Korea): leave out. Mzaar (Lebanon): skip. Tawaitnaw: leave out.
- Little Switzerland, Val Saint-Côme, Mount Pakenham, Hickory Hills: hold (come back later).
- San Pellegrino: the ENEL hydro cable car is not for skiers, so drop it and publish the rest (lane C).
- Portes du Soleil (and Cortina): the owner wants ONE map that loads only the part where the skier is, with seamless tracking across parts. Plan sent; waiting on the owner's go before building.
Still open: the black strip fix (proposed, being built with the names fix).

## Builder lanes (started 2026-12-13, 02:15 UTC)

Three builder sessions (cheaper model) build from the ranked queue; this session coordinates (gate decisions on
anything odd, merges, owner questions). Each lane builds about 10 a batch, opens a PR from `claude/lane-<l>-<n>`
and messages the coordinator; it does not merge.

| Lane | Area | Session |
| --- | --- | --- |
| A | US East, Midwest east of Chicago, eastern Canada | session_01PmcBjCNwUvdM4teAWfnp9k |
| B | US West, upper Midwest, western Canada | session_01PmcBjE1EZbQQ1Bi7scKZFs |
| C | International | session_01PmcBjG849Hs5yjko8Ry5rA |

Merge protocol: one PR at a time. Before merging, the PR must have merged the newest main and passed Checks; if not,
ask that lane to merge main again (generated files: take main's, rerun the generators). Look at the batch table and
held list before merging. Stop a lane by send_message "stop"; stop all if the owner says stop or a usage limit
passes 60%.
- Worldwide queue works: lane B batches 38-39 published 11 of 20 (Obertauern, Kals-Matrei, Folgarida-Marilleva, Hirmentaz, Roc d'Enfer, Gstaad-Saanen-Rougemont, Leukerbad, Disentis, Elsigenalp, Alpe du Grand Serre...).
- Hand-fix candidates (village gondolas not joined): Ax 3 Domaines (Baou), Cerler (Benasque gondola, Ampriu), Campiglio (Pinzolo express III), Unterbach-Eischoll (Raron cable car). Also Claviere (5 runs no lift reaches), Glacier 3000 (3 climbing runs), Val d'Allos (6 runs drawn twice), La Chapelle d'Abondance and Torgon (build_data failed).

## 2026-12-13 13:08
- Train 20 live (925). Train 21 = PR #418 (53 mountains, 978), merging. Next train: lane-a-36 (+7) and newer.
- Preview has globe fade + English names + strip fix (claude/preview-dec13); waiting on owner's test and OK.
- Lane A held: schatzalp-strela (6/10 lifts), 3-zinnen-dolomites (2 lifts unjoined): hand-fix candidates.
- Next train also: lane-a-37 (+9: Grindelwald-First, Puy-Saint-Vincent, Gargellen, Madrisa...)
- 2026-12-13 15:45 UTC: lane A held pinzolo (Pinzolo-Campiglio express II not joined) and santa-caterina (7 runs
  unreachable): add both to lane A's fix list next to Madonna di Campiglio. Lane B 47-48 and A-42 wait for train 25.
- 2026-12-13 14:56 UTC: lane C-25 pushed (13 published). Bigger held names for the fix phase: wurzeralm (8/19 lifts),
  freesports-arena-dachstein-krippenstein, foppolo-carona, monte-cimone, autrans. Train 25: A-42, B-47, B-48, C-25.
- 2026-12-13 15:45 UTC: train 25 = PR #422 (53 added, 1,161), merging. Train 26: lane-a-45 (holds a-44 and 7 English-name fixes), lane-b-51, lane-b-52, lane-c-26. Lane A held mottarone, tschappina-heinzenberg, valgrisenche.
- 2026-12-13 16:26 UTC: train 26 building (a-45, a-46, b-51..b-54, c-26, c-27). Train 27: lane-a-47 and newer. Add la-grave (a run climbs >12 m) to lane A's fix list; silverton-mountain held by C (guided-only).
- 2026-12-13 16:38 UTC: train 26 = PR #423 (77 added, 1,238). Train 27: a-47, b-55, b-56, c-28 and newer. Fix list adds candanchu and montecampione (C-28 held). Reminded B and C of stop lines.
- 16:44 UTC: lane-a-48 for train 27. Fix list adds diavolezza-lagalb (Lagalp lift not joined), prato-nevoso, tavascan.
- 17:25 UTC: B and C overshot their stop lines (C at line 278, B at 215). Told both to stop building: C to ratings phase, B to squares phase. Train 27: a-47..a-50, b-55..b-58, c-28, c-29 (rerun radar_coverage after merge). Lane A: 1 batch left then fix branches. Fix list adds roccaraso-rivisondoli.
- 17:36 UTC: lane A finished its queue (a-51) and started fix branches (engelberg-titlis first, preview only). Lane C ignored stop (pushed c-30); interrupted and resent. Train 28: a-51, b-59, b-60, c-30.

## 2026-12-13 afternoon: merges no longer go live (#433, #435, Zach)
Merging to main now updates the test site only; the live site changes only when an owner publishes a GitHub release
(v1.x.0). Never publish a release or create a v* tag unless an owner asks. Merge trains still merge on the standing
approval, but "confirm live" becomes "Deploy run on main green + test site shows the new count". Train 27 (#428) went
live before the change: 1,304 live. Every merge also puts main on the preview, replacing claude/preview-dec13; put it
back with deploy.mjs after merging main.
