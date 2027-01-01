# Boí Taüll (boi-taull)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**53 runs (41 named, 35.9 km), 9 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Neret I, Neret II, Snow Park (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: audit: stub: 1
- info: same counts as the previous build
- info: the resort's outline relation/2928027 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  43 on the list, 64 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
