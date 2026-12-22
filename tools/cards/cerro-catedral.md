# Cerro Catedral (cerro-catedral)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**99 runs (53 named, 61.8 km), 33 lifts. 4 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 6 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 100 of 101 run pieces  
  not reachable: ['La laguna']
- **LOOK**: 1 runs climb more than 12 m  
  1200 14 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (331767181, 377 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1068482785, 42 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 13, run climbs: 4, steep green: 1
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  43 on the list, 60 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
