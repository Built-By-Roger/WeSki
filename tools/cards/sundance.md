# Sundance (sundance)

Built 2026-12-22 by tools/pipeline.py. Terrain: not rebuilt (--checks-only).

**93 runs (71 named, 34.6 km), 10 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Black Forest, Pipeline Cat Track, Sunnyside Cat Track (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (769441055, 540 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 3
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  69 on the list, 101 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 5 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
