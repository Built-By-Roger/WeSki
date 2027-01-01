# Perfect North Slopes (perfect-north-slopes)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**22 runs (22 named, 7.0 km), 14 lifts. 3 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Broadway, Call Back, Cat Walk (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 4 runs have a moved line against the live map; 4 must go back  
  Clyde’s Super Slide: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 106 m at most, more than 70 m (it may be the next run); joins changed: run:Hoyt Connection, run:Hoyt's; Hoyt Connection: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 88 m at most, more than 70 m (it may be the next run); joins changed: run:Clyde’s Super Slide, run:Hoyt's; Prime Time: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Rewind; Rewind: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; moved 271 m at most, more than 70 m (it may  (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: change from the previous build: runs 24 -> 22, named 24 -> 22, km 6.6 -> 7.0  
  fewer lifts or named runs than before: compare before pushing
- info: 3 joins made automatically (look at the longest ones on the map)  
  Hollywood bottom ski 44 m; Magic carpet (top) ski 118 m; Magic carpet (top) ski 111 m
- pass: ratings checked against the resort's own list  
  24 on the list, 33 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 5 of 5 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
