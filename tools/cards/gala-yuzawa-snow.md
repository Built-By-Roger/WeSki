# ガーラ湯沢スノーリゾート, Gala Yuzawa Snow (gala-yuzawa-snow)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**39 runs (19 named, 16.5 km), 11 lifts. 2 things to look at.**

- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #504457844: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:1364267710, run:Edelweiss (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Batman top ski 41 m; unnamed#28 ski 89 m; 下山コース ファルコン ski 86 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (504457823, 761 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1235733889, 363 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1235733878, 47 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 4, run climbs: 1
- info: change from the previous build: runs 42 -> 39, km 18.4 -> 16.5
- info: --offline: lifts on the resort's list not found nearby (Diligence, Barouche, Sociable, Phaeton, Coach, Landau, Waggonette, Victoria, Chariot, Tilbury, Buggy); the wider search needs the network
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  17 on the list, 27 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 11 of 11 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
