# Lookout Pass (lookout-pass)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**56 runs (48 named, 37.3 km), 5 lifts. 3 things to look at.**

- **LOOK**: 9 runs on the resort's list are not on the map  
  Bigfoot Glades, Dilly Dally Alley, Exit 0, Get Back, K2C2, Parachute, Silver & Gold Glades, Silver Spur, Thunder Glades (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #1108858748: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Bigfoot Skiway, run:Eldorado (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  54 on the list, 69 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 56 of 56 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
