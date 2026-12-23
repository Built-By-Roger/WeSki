# Hoodoo (hoodoo)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**49 runs (40 named, 20.9 km), 6 lifts. 1 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  Catch Line, Midway Road, Midway Valley, Mirkwood, RV Row, Todd's Trees (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (546969786, 37 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  42 on the list, 61 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 7 of 7 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
