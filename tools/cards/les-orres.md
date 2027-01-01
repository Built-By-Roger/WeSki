# Les Orres (les-orres)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**75 runs (44 named, 50.0 km), 21 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  Prévieux (bottom) ski 130 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 2
- info: change from the previous build: km 50.1 -> 50.0
- pass: ratings checked against the resort's own list  
  34 on the list, 52 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 75 of 75 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
