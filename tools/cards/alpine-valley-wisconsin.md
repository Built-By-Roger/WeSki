# Alpine Valley (alpine-valley-wisconsin)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**21 runs (21 named, 5.8 km), 15 lifts. 2 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Lower Tracks, Upper Tracks (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1455213811, 427 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  23 on the list, 34 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
