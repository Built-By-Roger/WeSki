# Hovden Alpinsenter (hovden-alpinsenter)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**43 runs (26 named, 32.3 km), 9 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  Breiveskaret
- info: 1 joins made automatically (look at the longest ones on the map)  
  Myrsnipa top ski 40 m
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  24 on the list, 27 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
