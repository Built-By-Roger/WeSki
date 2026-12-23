# Sugar Mountain (sugar-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**26 runs (21 named, 7.4 km), 8 lifts. 1 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Crossover, Laurel Lane (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: audit: stub: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  21 on the list, 34 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 7 of 7 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
