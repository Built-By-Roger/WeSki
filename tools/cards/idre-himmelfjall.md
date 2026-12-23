# Idre Himmelfjäll (idre-himmelfjall)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**38 runs (31 named, 29.1 km), 13 lifts. 3 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Bergvättebacken (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #1593769638: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Snöflingan, run:Vajbranten (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Fjällglimten ski 12 m
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  30 on the list, 34 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 38 of 38 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
