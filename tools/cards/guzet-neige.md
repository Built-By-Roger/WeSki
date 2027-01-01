# Guzet-Neige (guzet-neige)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**48 runs (27 named, 27.6 km), 14 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #1027621056: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Souleillous 1 (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 5 joins made automatically (look at the longest ones on the map)  
  None bottom ski 170 m; None top walk 92 m; Arrech Rouge top walk 68 m; Picou top walk 90 m; Liaison Guzet ski 260 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (221204604, 59 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 2, no rating: 2, stub: 4
- info: change from the previous build: runs 49 -> 48
- info: the resort's outline relation/2924760 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  24 on the list, 39 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
