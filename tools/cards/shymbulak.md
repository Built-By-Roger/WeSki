# Шымбұлақ, Shymbulak, Шымбулак (shymbulak)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**21 runs (13 named, 11.4 km), 11 lifts. 3 things to look at.**

- **LOOK**: 10 runs on the resort's list are not on the map  
  Blizhnyaya pravaya, Elki-Palki, Gornaya, Greben, Greben Dvadtsatki, Olimpiyskiy, Sukhoy Log, Terrasa, Trassa imeni Artyomenko, Variant Grebnya (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  Perekhod Chimby
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1, run missing: 2
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  22 on the list, 19 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
