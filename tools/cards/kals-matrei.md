# Kals-Matrei (kals-matrei)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**145 runs (14 named, 52.5 km), 15 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 4 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  21 15 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1104047563, 30 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 4, lift missing: 1, no rating: 10, run climbs: 1
- info: change from the previous build: runs 144 -> 145, km 51.7 -> 52.5
- pass: ratings checked against the resort's own list  
  3 on the list, 17 matched, 1 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 146 of 146 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
