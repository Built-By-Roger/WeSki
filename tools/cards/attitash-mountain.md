# Attitash Mountain (attitash-mountain)

Built 2026-12-19 by tools/pipeline.py. Terrain: reused from the work folder.

**92 runs (72 named, 40.1 km), 8 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Bumper, Snowbelt (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  Broken Arrow Glade: tree run (no visible cut): not moved on photo evidence; no order list says it is wrong: keep the old line; joins changed: run:Wandering Skis (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Upper Saco ski 2 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1361942422, 50 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1361942429, 28 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: stub: 4
- info: change from the previous build: runs 88 -> 92, km 40.0 -> 40.1
- pass: ratings checked against the resort's own list  
  70 on the list, 106 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 7 of 7 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 94 of 94 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
