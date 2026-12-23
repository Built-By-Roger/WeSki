# Planai & Hochwurzen (planai-hochwurzen)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**145 runs (51 named, 70.5 km), 25 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  1a WM Startstrecke, 33 Waldfriedenhang (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: change from the previous build: runs 149 -> 145, named 53 -> 51, km 70.7 -> 70.5  
  fewer lifts or named runs than before: compare before pushing
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 90 m; None bottom walk 108 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (220473928, 126 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (32679099, 59 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 3, overlap: 1, run climbs: 2, run missing: 2, stub: 4
- pass: ratings checked against the resort's own list  
  37 on the list, 57 matched, 1 corrected from OpenStreetMap
- pass: lifts on the resort's list: 22 of 22 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 147 of 147 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
