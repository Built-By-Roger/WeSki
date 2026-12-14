# Lane B: held mountains, then Austrian lidar rebuilds (preview only)

Order from the coordinator (2026-12-14): Shahdag, The Remarkables, Gulmarg (gate), then the big Austrian maps on
Austrian 10 m / 1 m terrain with squares, comparing run and lift counts with live.

## Done
- the-remarkables (branch claude/fix-the-remarkables): through the gate (1 of 1 publish).
  Terrain: LINZ 1 m lidar (Queenstown 2021, 2016) with 30 m Copernicus filling the SE corner that has no lidar.
  Sunrise Face and Boulder Basin climbed 14 and 22 m: redrawn with tools/fit_terrain.mjs (moved 8 m and 14 m on
  average, 24 m and 68 m at most). Homeward Bound and Outward Bound end at car park P4 (dead_end_notes, per the trail
  map). Ratings from skimap map 50684: red read as black, black as double black (the harder reading; NZ colours).
  Tests: map-evidence, resorts-list, connections, resorts all pass; tests/cards.test.js times out at its 5 s limit
  (it checks 1,300 cards; took 10 s here), not a failure of this map. Not tried on a real phone. Not on live R2.

## Shahdag (sahdag-xizk-kompleksi-shahdag-mountain): NOT done, still held
Rebuilt once on branch claude/fix-shahdag (the earlier "fetch_dem failed" no longer happens; it builds: 33 runs, 13
lifts, terrain Copernicus GLO-90 90 m because GLO-30 is withheld for Azerbaijan). Gate still holds it: 15% of run
length unrated in OpenStreetMap, and 4 lifts isolated by rule. The resort site (shahdag.az) is blocked for this
session's network, so no official map was read; skimap id 3646 is the next source (maps list). The rebuilt files were
discarded (nothing of it is committed except this note).

## Gulmarg (gulmarg-phase-2): NOT started
Held as an owner question since batch-C18 (Kashmir is disputed): the owner decides whether and how to list it.

## Stopped
All builders paused by the owner's decision (2026-12-14). Cancelled: squares for more big maps (the maps keep loading
as now), Austrian lidar rebuilds. Not started: the western US ratings queue (tools/bulk/ratings-us-resume.md on
claude/ratings-us-2, from the bottom, branches claude/ratings-us-west-b-<n>).
Branches: claude/ratings-us-east-1 (US-east ratings, finished), claude/squares-6 (Courchevel - Meribel squares on the
preview; squares note tools/bulk/squares-resume.md), claude/fix-the-remarkables, claude/fix-shahdag (note only).
