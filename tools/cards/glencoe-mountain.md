# Glencoe Mountain (glencoe-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**41 runs (26 named, 17.3 km), 9 lifts. 4 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Bunny Run, Mugs Alley, The High Road (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: change from the previous build: runs 42 -> 41, named 27 -> 26, km 17.5 -> 17.3  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  The Canyon bottom ski 39 m; Rannoch Glades top ski 103 m; Black Downhill Ski Route bottom ski 45 m
- info: audit: no rating: 2, run missing: 1, steep green: 1
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  19 on the list, 31 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 41 of 41 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
