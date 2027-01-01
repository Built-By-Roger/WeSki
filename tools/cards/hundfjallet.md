# Hundfjället (hundfjallet)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**49 runs (25 named, 27.4 km), 20 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  Trollskogen ski 2 m
- info: audit: stub: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  22 on the list, 31 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
