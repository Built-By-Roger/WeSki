# Kappl (kappl)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**158 runs (8 named, 36.7 km), 12 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top walk 137 m
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1
- info: change from the previous build: runs 154 -> 158, km 32.9 -> 36.7
- pass: ratings checked against the resort's own list  
  1 on the list, 2 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 158 of 158 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
