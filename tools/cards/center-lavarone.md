# Ski Center Lavarone (center-lavarone)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**21 runs (19 named, 12.7 km), 16 lifts. 2 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Campo Scuola Basson, Cisk 1-2, Masador 1-2 (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 29 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
