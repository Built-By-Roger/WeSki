# Nesfjellet Alpinsenter (nesfjellet-alpinsenter)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**27 runs (7 named, 14.6 km), 8 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 4 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1, stub: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  1 on the list, 1 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
