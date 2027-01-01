# Black Mountain (black-mountain)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**68 runs (59 named, 17.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Dire Gamble, Vaboom (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: runs 67 -> 68, named 65 -> 59, km 17.4 -> 17.7  
  fewer lifts or named runs than before: compare before pushing
- info: 5 joins made automatically (look at the longest ones on the map)  
  Champagne Problems top walk 81 m; Blackout top ski 77 m; Backout top ski 63 m; Really Flat top ski 50 m; Champagne Problems walk 216 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (773007177, 60 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 1, run missing: 1
- pass: ratings checked against the resort's own list  
  61 on the list, 101 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 5 of 5 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 69 of 69 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
