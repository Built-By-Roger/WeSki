# Brunni-Holzegg-Rotenflue (brunni-holzegg-rotenflue)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**35 runs (6 named, 15.8 km), 9 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: reachable from the base: 34 of 35 run pieces  
  not reachable: ['unnamed#5']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Skiroute 22 Zwäcken-Brunni bottom ski 192 m; unnamed#2 ski 12 m; unnamed#21 ski 181 m
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 5, lift missing: 3, run climbs: 1, run missing: 1, stub: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  3 on the list, 4 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
