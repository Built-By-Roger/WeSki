# Espace Cambre d'Aze (espace-cambre-d-aze)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**45 runs (25 named, 25.4 km), 15 lifts. 4 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  La Mogul, Levant, Sapinière (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 runs have a moved line against the live map; 2 must go back  
  Roc Rouge: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #1360896224: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.24 -> 0.10: the new line follows the slope worse (the two signals disagree); joins changed: run:85521893, run:La Promenade en Forêt (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: change from the previous build: runs 49 -> 45, km 25.6 -> 25.4  
  fewer lifts or named runs than before: compare before pushing
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: the resort's outline relation/4638704 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  24 on the list, 46 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
