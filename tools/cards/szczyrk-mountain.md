# Szczyrk Mountain (szczyrk-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**20 runs (16 named, 18.3 km), 11 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 shown runs rated by guess  
  (no name), Arena Maxiland
- **LOOK**: reachable from the base: 19 of 20 run pieces  
  not reachable: ['Kopa']
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  0 on the list, 0 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
