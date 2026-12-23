# Kelly Canyon (kelly-canyon)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**60 runs (49 named, 26.3 km), 4 lifts. 1 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Sage Ridge (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Boundary top ski 162 m; Crystal Cruise bottom ski 162 m; Peel Off top ski 39 m; None bottom ski 55 m
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  47 on the list, 75 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 5 of 5 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
