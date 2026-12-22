# Stoneham (touristique-stoneham)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**62 runs (42 named, 31.6 km), 6 lifts. 1 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  La Pic-Bois (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 1 joins made automatically (look at the longest ones on the map)  
  La Rock 'n Roll top ski 50 m
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  42 on the list, 74 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
