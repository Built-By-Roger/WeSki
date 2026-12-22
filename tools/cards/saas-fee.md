# Saas Fee (saas-fee)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**96 runs (35 named, 49.4 km), 26 lifts. 2 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Galen (Skiroute 02b), Galen (rot), Galen (schwarz), Moräne (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs climb more than 12 m  
  Allalin (Sommer) 26 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Metro top ski 115 m; None bottom ski 85 m
- info: 8 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, run climbs: 1, run missing: 1
- info: same counts as the previous build
- info: the resort's outline relation/3609152 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  28 on the list, 33 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 23 of 23 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 96 of 96 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
