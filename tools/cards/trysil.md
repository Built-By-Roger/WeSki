# Trysil (trysil)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**170 runs (83 named, 96.8 km), 39 lifts. 3 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  24, 60, Eventyr (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Transport
- **LOOK**: reachable from the base: 181 of 183 run pieces  
  not reachable: ['67', 'unnamed#149']
- info: 7 joins made automatically (look at the longest ones on the map)  
  None bottom ski 58 m; None top ski 39 m; 53 ski 6 m; 50 ski 77 m; 80 ski 71 m; unnamed#153 ski 390 m; L2 ski 261 m
- info: 13 run pieces hidden (not on the resort's list and not a link)  
  (no name) (775786766, 545 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (31185272, 384 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (775786765, 257 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1494413094, 137 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1482947458, 77 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1555042752, 66 m): OpenStreetMap: backcountry, no nam
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 2, no rating: 3, stub: 3
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  81 on the list, 81 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 38 of 38 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
