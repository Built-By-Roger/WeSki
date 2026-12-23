# Bormio Ski (bormio)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**94 runs (42 named, 34.2 km), 14 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  Skiweg Palo 2
- **LOOK**: 1 runs climb more than 12 m  
  Vallone 44 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  La Rocca bottom walk 49 m; Stelvio 4 bottom ski 78 m; La Rocca ski 63 m
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, run climbs: 2, run missing: 3, run uphill: 1, stub: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  31 on the list, 58 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 94 of 94 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
