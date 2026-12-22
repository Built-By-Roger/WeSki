# Bormio Ski (bormio)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**94 runs (42 named, 34.2 km), 14 lifts. 4 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 10 runs have a moved line against the live map; 7 must go back  
  #393006384: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:1133558104, run:Bimbi Al Sole 2; La Rocca: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Bormio 2000 - Cimino, lift:Bormio 2000 - Pian dei Larici, run:1133993923, run:La Rocca; #1135764521: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 122 m at most, more than 70 m (it may be the next run); joins changed: run:1352860414, run:Nevada; #1352860414: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.44 -> 0.26: the new l (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  Skiweg Palo 2
- **LOOK**: 1 runs climb more than 12 m  
  Vallone 44 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  La Rocca bottom walk 49 m; Stelvio 4 bottom ski 78 m; La Rocca ski 63 m
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, run climbs: 2, run missing: 3, run uphill: 1, stub: 2
- info: change from the previous build: runs 95 -> 94, km 35.0 -> 34.2
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  31 on the list, 58 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: reachable from the base: 94 of 94 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
