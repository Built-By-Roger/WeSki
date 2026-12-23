# Blue Knob (blue-knob)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**37 runs (30 named, 12.9 km), 5 lifts. 2 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Beginner's Area, Burma, Road, Stembogan Field (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  East Wall Traverse bottom ski 55 m
- info: audit: flat black: 1
- info: change from the previous build: runs 36 -> 37
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  37 on the list, 47 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
