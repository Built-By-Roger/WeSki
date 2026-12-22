# Gerlitzen Alpe (gerlitzen-alpe)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**94 runs (46 named, 41.6 km), 20 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  6 Walderlebnis Umfahrung Kanzelhöhe 12 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skiroute 32 zur Kammerhütte top ski 232 m; Skiroute 32 zur Kammerhütte ski 301 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1426390586, 39 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1122797876, 25 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 3, flat black: 2, no rating: 1, run climbs: 2
- info: change from the previous build: runs 96 -> 94, km 41.7 -> 41.6
- pass: ratings checked against the resort's own list  
  35 on the list, 74 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 96 of 96 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
