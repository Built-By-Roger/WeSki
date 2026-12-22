# Cypress Mountain (cypress-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**97 runs (63 named, 31.0 km), 8 lifts. 2 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  Cascade, Detention Glades, Fork, Lower Fork, PGS (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Sunshine Face Glades top ski 39 m; Sunshine Face Glades bottom ski 55 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (91317050, 45 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (40040444, 30 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 7, stub: 1
- info: change from the previous build: runs 96 -> 97
- pass: ratings checked against the resort's own list  
  63 on the list, 96 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 7 of 7 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 99 of 99 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
