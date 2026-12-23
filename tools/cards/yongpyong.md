# 용평리조트, Yongpyong (yongpyong)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**36 runs (22 named, 23.7 km), 12 lifts. 2 things to look at.**

- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  Rainbow Paradise: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Green ski 2 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: lift missing: 1, no rating: 5
- info: change from the previous build: runs 37 -> 36
- info: --offline: lifts on the resort's list not found nearby (Gold, New Gold, Bridge, Red, Blue, Silver, Green, Rainbow); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  21 on the list, 36 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 14 of 14 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
