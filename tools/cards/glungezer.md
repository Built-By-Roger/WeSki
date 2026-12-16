# Glungezer (glungezer)

Built 2026-12-15 by tools/pipeline.py. Terrain: reused from the work folder.

**16 runs (10 named, 13.3 km), 6 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  7 Kanonenrohr und Verlängerung, Kanonenrohr und Verlängerung (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: same counts as the previous build
- info: the resort's outline relation/6125772 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  21 on the list, 15 matched, 0 corrected from OpenStreetMap
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
