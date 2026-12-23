# Le Semnoz (le-semnoz)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**24 runs (21 named, 15.8 km), 9 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 6 shown runs rated by guess  
  Combettes, La Chevrette, Les Faons, Lutins, Ourson, Vernettes
- info: 1 joins made automatically (look at the longest ones on the map)  
  Remonte Luge (top) ski 118 m
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  15 on the list, 22 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
