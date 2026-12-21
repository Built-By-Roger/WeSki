# Sun Valley - Bald Mountain (sun-valley-bald-mountain)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**156 runs (102 named, 88.8 km), 12 lifts. 1 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  29 Turns, Bear Den, Pioneer Bowl, Ridge S. Slopes, Sheep Camp, Tim's, Wolverton (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#13 ski 69 m; unnamed#114 ski 18 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (342092638, 486 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1348056389, 25 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1348056388, 18 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: flat black: 2, run climbs: 1, steep green: 5
- info: change from the previous build: runs 158 -> 156, named 101 -> 102, km 88.9 -> 88.8
- pass: ratings checked against the resort's own list  
  117 on the list, 165 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 12 of 12 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 159 of 159 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
