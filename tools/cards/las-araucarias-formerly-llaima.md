# Las Araucarias (Formerly Llaima) (las-araucarias-formerly-llaima)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**11 runs (10 named, 11.9 km), 4 lifts. 2 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  Araucaria, Bajada del Medio, Congullío, Corniza, Sierra Nevada (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  Alemán bottom walk 235 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  9 on the list, 7 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
