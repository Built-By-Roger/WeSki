# Le Collet d'Allevard (le-collet-d-allevard)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**56 runs (28 named, 23.9 km), 10 lifts. 3 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Les Goutianes, Plagne (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: lifts on the resort's list: 10 of 11 on the map  
  MISSING: Tapetto. A missing chair or gondola usually means a missing area: find it before going live (not in OpenStreetMap: extra_lifts; removed by the resort: explain it in the official json under lifts_explained)
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #1513509123: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Gentiane; #1509751174: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Pré Rond, run:Bouquetin (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1509751172, 58 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 1, stub: 3
- info: change from the previous build: runs 58 -> 56, km 24.2 -> 23.9
- info: --offline: lifts on the resort's list not found nearby (Tapetto); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  27 on the list, 30 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 57 of 57 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
