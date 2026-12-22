# 雪如意滑雪场 (resort-hebei-504760)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**29 runs (29 named, 31.4 km), 7 lifts. 3 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  A2, B11, C10, D7 (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 6 shown runs rated by guess  
  D1, D2, D3, D4, D5, D6
- info: 2 joins made automatically (look at the longest ones on the map)  
  C2 ski 27 m; Magic carpet (bottom) ski 117 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  26 on the list, 22 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
