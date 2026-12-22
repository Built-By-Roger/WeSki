# Mountain Creek (mountain-creek)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**48 runs (45 named, 20.0 km), 9 lifts. 1 things to look at.**

- **LOOK**: change from the previous build: runs 43 -> 48, named 41 -> 45, lifts 11 -> 9, km 18.1 -> 20.0  
  fewer lifts or named runs than before: compare before pushing
- pass: ratings checked against the resort's own list  
  32 on the list, 54 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 9 of 9 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 runs have a moved line against the live map; 0 must go back
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
