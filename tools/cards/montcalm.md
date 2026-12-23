# Ski Montcalm (montcalm)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**22 runs (22 named, 8.8 km), 9 lifts. 2 things to look at.**

- **LOOK**: 7 runs on the resort's list are not on the map  
  Cachette, Forêt Enchantée, Lucky's, Mash-up, Pitch Bas, Tornade, Zip-Zap (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  29 on the list, 65 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
