# Idre Fjäll (idre-fjall)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**55 runs (39 named, 35.2 km), 25 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 3 joins made automatically (look at the longest ones on the map)  
  Västbacken self timer top ski 42 m; Ostbacken ski 34 m; Chocken walk 47 m
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  41 on the list, 50 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
