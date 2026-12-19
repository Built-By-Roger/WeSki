# Pebble Creek (pebble-creek)

Built 2026-12-14 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**59 runs (51 named, 25.4 km), 3 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Easy Street, Sun Dog, Wicked Wilma (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: change from the previous build: runs 60 -> 59, km 25.5 -> 25.4
- info: the resort's outline relation/4851664 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  50 on the list, 70 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 4 of 4 on the map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 59 of 59 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
