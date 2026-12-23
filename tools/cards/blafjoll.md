# Bláfjöll (blafjoll)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**32 runs (6 named, 11.6 km), 13 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#32 ski 34 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1034551345, 33 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1034551344, 13 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 1, no rating: 7
- info: change from the previous build: runs 34 -> 32
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  4 on the list, 4 matched, 2 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
