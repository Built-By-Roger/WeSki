# Les Monts d'Olmes (les-monts-d-olmes)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**36 runs (13 named, 15.0 km), 12 lifts. 4 things to look at.**

- **LOOK**: 9 runs on the resort's list are not on the map  
  Accès Fage-belle, Arti-chaud, Bruyères, Coq, Coquelet, Gabarut, Poussin 1, Poussin 2, Pradeilles (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #245533326: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Myrtilles (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 143 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (245533320, 615 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (245533330, 225 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 4, stub: 1
- info: change from the previous build: runs 37 -> 36, km 15.1 -> 15.0
- info: the resort's outline relation/4638678 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 19 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 38 of 38 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
