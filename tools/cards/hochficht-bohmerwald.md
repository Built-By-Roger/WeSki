# Hochficht-Böhmerwald (hochficht-bohmerwald)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**20 runs (17 named, 17.5 km), 9 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 4 joins made automatically (look at the longest ones on the map)  
  11 Zwieselberg-Skiroute bottom ski 73 m; Comic Slalom top ski 50 m; Comic Slalom bottom ski 77 m; Fichtl Kids Park (top) ski 146 m
- info: audit: run missing: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  13 on the list, 14 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
