# La Rosière (la-rosiere)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**119 runs (50 named, 67.1 km), 29 lifts. 1 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  CABRI (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom walk 171 m; Fourdaz top walk 212 m; Fourdaz walk 215 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1242489526, 87 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1218109597, 36 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1250920222, 22 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1029760668, 16 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, lift missing: 1, no rating: 15, run missing: 3, stub: 2
- info: change from the previous build: runs 120 -> 119, km 67.6 -> 67.1
- info: the resort's outline relation/5752780 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  128 on the list, 54 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 20 of 20 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 123 of 123 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
