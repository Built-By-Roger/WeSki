# Bláfjöll (blafjoll)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**34 runs (6 named, 11.6 km), 13 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#32 ski 34 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: lift missing: 1, no rating: 7
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  4 on the list, 4 matched, 2 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
