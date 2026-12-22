# Latemar Dolomites (latemar-dolomites)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**79 runs (53 named, 39.7 km), 20 lifts. 4 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 runs have a moved line against the live map; 1 must go back  
  #1015924158: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Agnello Canalone, run:Val Todesca (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 runs climb more than 12 m  
  Toler 12 m
- **LOOK**: change from the previous build: runs 87 -> 79, km 40.1 -> 39.7  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  27 Panoramica bottom ski 51 m
- info: 11 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1020003573, 48 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1020003574, 45 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1035803663, 36 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1037201633, 34 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1036365260, 27 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1037187991, 26 m): unnamed pi
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 1, run missing: 2, stub: 3
- pass: ratings checked against the resort's own list  
  48 on the list, 77 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 90 of 90 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
