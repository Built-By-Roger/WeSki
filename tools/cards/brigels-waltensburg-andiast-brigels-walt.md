# Brigels-Waltensburg-Andiast, Brigels-Waltenburg-Andiast, Breil-Vuorz-Andiast (brigels-waltensburg-andiast-brigels-walt)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**75 runs (29 named, 31.0 km), 12 lifts. 1 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Anfängerpiste Curtginet, Parli - Canischauna, Traverse plaun Miret (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Denter Vals bottom ski 53 m; Burleun ski 270 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (907534263, 45 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: change from the previous build: runs 77 -> 75, km 31.1 -> 31.0
- info: the resort's outline relation/9050228 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  24 on the list, 36 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 76 of 76 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
