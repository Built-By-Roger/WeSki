# Obergurgl-Hochgurgl (obergurgl-hochgurgl)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**142 runs (32 named, 67.9 km), 26 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 ratings changed against the live map  
  Verwall: rating 2 -> 3 with no source and date in the official json "changes"
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 46 m; unnamed#63 ski 13 m
- info: 7 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1, run missing: 2, stub: 3
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  10 on the list, 35 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 142 of 142 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
