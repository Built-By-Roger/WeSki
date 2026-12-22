# Mount Buller (mount-buller)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**104 runs (90 named, 48.3 km), 21 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 runs climb more than 12 m  
  Fanny's Finish 14 m; Home Trail 16 m
- info: 7 joins made automatically (look at the longest ones on the map)  
  None top ski 66 m; Frenchmans top ski 83 m; Chute 1 top ski 46 m; Chute 2 top ski 44 m; Chute 3 top ski 44 m; Shakey Knees Access top ski 81 m; Dam Run walk 78 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 2, no rating: 1, run climbs: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  76 on the list, 125 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 104 of 104 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
