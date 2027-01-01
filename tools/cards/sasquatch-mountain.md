# Sasquatch Mountain (sasquatch-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**40 runs (38 named, 18.8 km), 5 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Baby Bowl, Bigfoot (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs climb more than 12 m  
  Baby Bowl Hike 13 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Baby Bowl Hike ski 265 m
- info: audit: flat black: 2, no rating: 1, run climbs: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  33 on the list, 51 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 5 of 5 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
