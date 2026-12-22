# Brandnertal – Brand/​Bürserberg (brandnertal-brand-burserberg)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**87 runs (8 named, 49.9 km), 12 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: reachable from the base: 86 of 87 run pieces  
  not reachable: ['Schedlerhoflift Berg - Schedlerhoflift Tal']
- **LOOK**: 1 runs climb more than 12 m  
  Loischbahn Berg - Tal 15 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#49 ski 63 m; unnamed#8 ski 290 m
- info: 6 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, no rating: 1, run climbs: 2
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  2 on the list, 3 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
