# Whitecap Mountain (whitecap-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**53 runs (47 named, 19.8 km), 6 lifts. 3 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Bunny Bowl (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: whole map moved 12 m west, 3 m north against the live map (shift_m)  
  no photo-cut scores: run align_trails.py <id> <src> --review
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #1340407235: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Balzano, run:Grey Eagle; #1340407219: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.78 -> 0.64: the new line follows the slope worse (the two signals disagree) (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Surface lift (top) ski 137 m
- info: audit: run missing: 1
- info: change from the previous build: km 19.9 -> 19.8
- pass: ratings checked against the resort's own list  
  44 on the list, 64 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
