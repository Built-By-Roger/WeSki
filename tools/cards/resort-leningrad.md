# Золотая Долина (resort-leningrad)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**18 runs (7 named, 5.2 km), 13 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 ratings changed against the live map  
  Эдельвейс: rating 0 -> 1 with no source and date in the official json "changes"
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Surface lift (top) ski 132 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 3
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  7 on the list, 11 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
