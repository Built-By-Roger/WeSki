# The Remarkables (the-remarkables)

Built 2026-12-14 by tools/pipeline.py. Terrain: reused from the work folder.

**39 runs (36 named, 21.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Gallipoli Chutes top walk 218 m; Elevator walk 69 m; Front Face ski 65 m; Boulder Basin ski 43 m; Emerald Buttress ski 306 m
- info: audit: dead end: 2, flat black: 1, no rating: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  35 on the list, 57 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 39 of 39 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
