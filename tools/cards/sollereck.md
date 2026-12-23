# Skigebiet Söllereck (sollereck)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**23 runs (12 named, 11.5 km), 11 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Familienabfahrt, Himmelfahrt, Höllenritt (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  Surface lift (bottom) ski 116 m
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: the resort's outline relation/4586651 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  13 on the list, 14 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
