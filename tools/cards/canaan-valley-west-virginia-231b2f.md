# Canaan Valley (canaan-valley-west-virginia-231b2f)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**45 runs (40 named, 14.1 km), 6 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Easy Does It (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  Lower Prosperity bottom ski 51 m; Ramble Cutback ski 56 m
- info: audit: run missing: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  32 on the list, 50 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
