# Buttermilk (buttermilk)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**50 runs (42 named, 40.0 km), 8 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Alex's Alley, Klaus' Way, Little Teaser (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 ratings changed against the live map  
  Homestead Road: rating 0 -> 1 with no source and date in the official json "changes"
- info: 4 joins made automatically (look at the longest ones on the map)  
  Under My Thumb bottom ski 47 m; Panda Hill ski 6 m; Ski School Lift (bottom) ski 141 m; Ski School Magic Carpet (bottom) ski 141 m
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  41 on the list, 66 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 5 of 5 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
