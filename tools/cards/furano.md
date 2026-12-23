# 富良野スキー場, Furano ski resort, ふらのスキー場 (furano)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**62 runs (28 named, 28.8 km), 10 lifts. 2 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Training B 14 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (667041756, 362 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (667041761, 306 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1, run climbs: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  25 on the list, 31 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 64 of 64 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
