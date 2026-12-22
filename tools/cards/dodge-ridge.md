# Dodge Ridge (dodge-ridge)

Built 2026-12-22 by tools/pipeline.py. Terrain: not rebuilt (--checks-only).

**67 runs (67 named, 35.7 km), 11 lifts. 1 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Fast Eddies, Morningside (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: audit: flat black: 2
- info: same counts as the previous build
- info: the resort's outline relation/3139919 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  69 on the list, 104 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
