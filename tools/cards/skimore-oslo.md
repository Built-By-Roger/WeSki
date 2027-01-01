# Skimore Oslo (skimore-oslo)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**44 runs (16 named, 11.3 km), 11 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Skiveien, Wyllerlinken (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (53238673, 54 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1, stub: 1
- info: change from the previous build: km 11.4 -> 11.3
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  17 on the list, 15 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 runs have a moved line against the live map; 0 must go back  
   (no photo-cut scores: run align_trails.py <id> <src> --review)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
