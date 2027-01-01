# Zieleniec (zieleniec)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**81 runs (22 named, 21.2 km), 31 lifts. 4 things to look at.**

- **LOOK**: 22 runs on the resort's list are not on the map  
  Alpina, BT Prawa, D2 Prawa, G1 Prawa 2, G1 Prawa 3, G5 Lewa, G5 Prawa, M1 Lewa, M1 Prawa, M1 Prawa 2, M2 Prawa, M3 Lewa, M4 Lewa, M5 Prawa, N10A, N10B, N7 Lewa, Na krechę, Serpentina, Spacerowa, W3 Prawa 2, Z Masarykowej (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: reachable from the base: 81 of 82 run pieces  
  not reachable: ['unnamed#14']
- **LOOK**: change from the previous build: lifts 32 -> 31, km 21.8 -> 21.2  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 108 m; None bottom ski 64 m; unnamed#79 ski 76 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (786192212, 571 m): unnamed piece, not on the resort's list, not joined to it
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: audit: run missing: 1
- pass: ratings checked against the resort's own list  
  42 on the list, 40 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
