# Nub's Nob (nub-s-nob)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**48 runs (48 named, 17.2 km), 9 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  JB Arena, One Moore, Panda Land (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Tower Glades ski 359 m; Arena Glades ski 174 m; Race Arena ski 2 m
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  47 on the list, 76 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
