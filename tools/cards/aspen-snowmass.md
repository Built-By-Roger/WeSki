# Aspen Snowmass (aspen-snowmass)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**147 runs (129 named, 143.7 km), 16 lifts. 2 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  Burn Cliffs, Coyote Hollow, Free Fall Glades, Hang On Halvin's, Sunkiss, West Garrett (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: lifts 18 -> 16  
  fewer lifts or named runs than before: compare before pushing
- info: 7 joins made automatically (look at the longest ones on the map)  
  Gowdy's top ski 74 m; Ptarmigan top ski 184 m; AMF top ski 154 m; Little Headwall top ski 170 m; Blue Grouse bottom ski 81 m; Cabin bottom ski 59 m; Split Tree walk 239 m
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, stub: 1
- pass: ratings checked against the resort's own list  
  116 on the list, 196 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 16 of 16 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 147 of 147 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
