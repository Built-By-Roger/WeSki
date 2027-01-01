# 49° North Mountain (49-north-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**95 runs (89 named, 58.9 km), 7 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Sara's Lane (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs climb more than 12 m  
  Chilkoot Pass 14 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Pipeline bottom ski 45 m; Boothill ski 214 m
- info: audit: run climbs: 1, steep green: 1
- info: change from the previous build: runs 88 -> 95, named 83 -> 89, km 56.3 -> 58.9
- pass: ratings checked against the resort's own list  
  91 on the list, 146 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 7 of 7 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 runs have a moved line against the live map; 0 must go back  
   (no photo-cut scores: run align_trails.py <id> <src> --review)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 95 of 95 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
