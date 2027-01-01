# Forni di Sopra (forni-di-sopra)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**55 runs (14 named, 12.9 km), 10 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 3 joins made automatically (look at the longest ones on the map)  
  Plan Dai Pos ski 47 m; Tappeto Fantasy Snow Park (top) ski 118 m; Tappeto Fantasy Snow Park (bottom) ski 132 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1534586530, 32 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 1, stub: 3
- info: same counts as the previous build
- info: the resort's outline relation/9458645 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  14 on the list, 25 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 56 of 56 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
