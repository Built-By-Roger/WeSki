# Kläppen (klappen)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**60 runs (38 named, 26.2 km), 23 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Skogssnigeln (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 41 m; unnamed#25 ski 63 m; Gullbrändans ski in/out 2 ski 61 m
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  35 on the list, 37 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
