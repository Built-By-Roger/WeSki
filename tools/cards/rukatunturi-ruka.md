# Rukatunturi, Ruka (rukatunturi-ruka)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**88 runs (38 named, 25.1 km), 24 lifts. 4 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Kelo unmaintained, Midway slope, Rosa and Rudolf Family Park, Vuosseli FreeRide (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 runs have a moved line against the live map; 4 must go back  
  #45069288: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #99999895: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.28 -> 0.17: the new line follows the slope worse (the two signals disagree); #1328395463: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #1332885071: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.44 -> 0.06: the new line follows the slope worse (the two signals disagree); joins changed: lift:Village-2-Valley Gondola, run:Front Slope no. 1 (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: change from the previous build: runs 96 -> 88, km 25.6 -> 25.1  
  fewer lifts or named runs than before: compare before pushing
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 44 m; Surface lift (bottom) ski 127 m
- info: 12 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1487678355, 74 m): unnamed piece, not on the resort's list, not joined to it; (no name) (1487678357, 66 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1327849048, 57 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1487678356, 56 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1327849057, 49 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1328395469, 47 m): unnamed piece, not on the
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 4
- pass: ratings checked against the resort's own list  
  33 on the list, 50 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 100 of 100 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
