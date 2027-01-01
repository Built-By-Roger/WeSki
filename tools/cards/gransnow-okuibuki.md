# グランスノー奥伊吹, Gransnow Okuibuki (gransnow-okuibuki)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**18 runs (11 named, 7.1 km), 11 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  オレンジトンネル (top) ski 110 m; オレンジトンネル (bottom) ski 125 m
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  10 on the list, 10 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
