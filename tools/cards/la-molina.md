# La Molina (la-molina)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**88 runs (65 named, 52.8 km), 17 lifts. 1 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  El Llac, Isards, La Connexió, Slàlom Tecnològic (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Dues Estacions bottom ski 134 m; Dues Estacions top walk 144 m; Solell ski 13 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: run missing: 2
- info: change from the previous build: runs 80 -> 88, named 57 -> 65, km 49.8 -> 52.8
- info: the resort's outline relation/19938694 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  67 on the list, 106 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 16 of 16 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 88 of 88 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
