# Sonnenkopf (sonnenkopf)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**55 runs (23 named, 38.4 km), 12 lifts. 3 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Übungshang (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Kuhtäli 17 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skiroute Klösterle Dorfmitte bottom ski 204 m; Waldabfahrt ski 16 m
- info: audit: dead end: 1, run climbs: 1, stub: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  45 on the list, 42 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
