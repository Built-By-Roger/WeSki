# Montana Snowbowl (montana-snowbowl)

Built 2026-12-14 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**68 runs (60 named, 45.4 km), 6 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Big Sky, Hell's Kitchen, Il Gornino (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Double Jeopardy ski 13 m
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  60 on the list, 98 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 5 of 6 on the map  
   Small lifts not on the map: First Run Tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 68 of 68 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
