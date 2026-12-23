# Aprica (aprica)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**120 runs (28 named, 37.2 km), 15 lifts. 2 things to look at.**

- **LOOK**: 2 runs have a moved line against the live map; 1 must go back  
  #1126021469: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Collegamento Magnolta - B top ski 47 m; Collegamento Granvia del Gallo Magnolta - Palabione ski 17 m; unnamed#76 ski 77 m; Collegamento B - Magnolta ski 134 m; Collegamento Baradello - Campetti ski 3 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1125730336, 39 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 2, overlap: 1, run missing: 1, stub: 12
- info: change from the previous build: km 37.5 -> 37.2
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  27 on the list, 44 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 17 of 17 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 121 of 121 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
