# Riserva Bianca (riserva-bianca)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**60 runs (33 named, 42.4 km), 18 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  Giorgio Armand ski 6 m; unnamed#56 ski 32 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (44640829, 23 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, run climbs: 1
- info: change from the previous build: runs 61 -> 60
- info: the resort's outline relation/3545224 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  0 on the list, 33 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 61 of 61 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
