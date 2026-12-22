# Roc d'Enfer (roc-d-enfer)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**78 runs (26 named, 30.5 km), 16 lifts. 2 things to look at.**

- **LOOK**: 4 runs have a moved line against the live map; 4 must go back  
  La Grande Terche: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; La Chanterelle: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 179 m at most, more than 70 m (it may be the next run); joins changed: lift:Lac, run:La Chanterelle; Les Lanches: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 179 m at most, more than 70 m (it may be the next run); Le Lac: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:La Chanterelle (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1, run missing: 1
- info: change from the previous build: runs 79 -> 78, km 29.9 -> 30.5
- info: the resort's outline relation/5757156 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 42 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 16 of 16 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 78 of 78 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
