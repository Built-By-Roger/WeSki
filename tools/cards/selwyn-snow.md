# Selwyn Snow (selwyn-snow)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**29 runs (22 named, 8.6 km), 8 lifts. 3 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Gallah's Gully (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #1359237923: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:1359237925; #1357616924: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Boomerang Platter, run:Easy Street (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Sunny Side ski 31 m
- info: audit: no rating: 2
- info: change from the previous build: runs 30 -> 29, km 8.7 -> 8.6
- pass: ratings checked against the resort's own list  
  23 on the list, 38 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
