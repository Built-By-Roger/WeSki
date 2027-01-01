# Brimacombe (brimacombe)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**25 runs (23 named, 10.3 km), 7 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #365110857: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:West Quad Chair, run:Promenade, run:Rutherford's Cut, run:West Ridge (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (365110853, 43 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: change from the previous build: runs 27 -> 25, km 10.5 -> 10.3
- info: the resort's outline relation/5428792 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  23 on the list, 36 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
