# Pico Mountain (pico-mountain)

Built 2026-12-19 by tools/pipeline.py. Terrain: reused from the work folder.

**89 runs (58 named, 34.9 km), 7 lifts. 1 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Upper K.A. Glades (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Lower Pike ski 51 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1100861954, 65 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1105838856, 39 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 2, no rating: 1, run missing: 1, stub: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  58 on the list, 91 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 91 of 91 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
