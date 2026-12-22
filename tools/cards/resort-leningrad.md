# Золотая Долина (resort-leningrad)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**18 runs (7 named, 5.2 km), 13 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 3 runs have a moved line against the live map; 3 must go back  
  Детский склон: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #1349101325: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #1360649968: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.91 -> 0.78: the new line follows the slope worse (the two signals disagree); joins changed: run:Новый склон (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Surface lift (top) ski 132 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 3
- info: change from the previous build: km 5.3 -> 5.2
- pass: ratings checked against the resort's own list  
  7 on the list, 11 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
