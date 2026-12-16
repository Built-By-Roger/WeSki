# Arêches Beaufort (areches-beaufort)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**73 runs (40 named, 40.8 km), 15 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  Boulevard de Liaison bottom walk 249 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 3
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  27 on the list, 47 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 73 of 73 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
