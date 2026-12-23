# Czarna Góra (czarna-gora)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**30 runs (7 named, 10.9 km), 13 lifts. 3 things to look at.**

- **LOOK**: 11 runs on the resort's list are not on the map  
  A, B FIS, C FIS, H, I, J, K, L, M, Misiowa Polana, Saneczkowa Polana (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: reachable from the base: 28 of 30 run pieces  
  not reachable: ['E', 'F FIS']
- info: 1 joins made automatically (look at the longest ones on the map)  
  E ski 8 m
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  18 on the list, 15 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
