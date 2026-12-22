# Sierra-at-Tahoe (sierra-at-tahoe)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**52 runs (49 named, 32.8 km), 13 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Escape (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  Upper Castle: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 named runs are hidden on one plain-text source  
  Chair Line (unofficial)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Clipper bottom ski 54 m; Horsetail top ski 56 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Chair Line (unofficial) (1479813116, 565 m): hidden by hand: named unofficial in OpenStreetMap and not on the resort's trail map
- info: audit: flat black: 1, lift missing: 1
- info: change from the previous build: km 32.7 -> 32.8
- pass: ratings checked against the resort's own list  
  51 on the list, 59 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 13 of 13 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
