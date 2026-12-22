# Cerro Catedral (cerro-catedral)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**99 runs (53 named, 61.8 km), 33 lifts. 5 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #331812619: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:A Punta (no photo-cut scores: run align_trails.py <id> <src> --review)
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
- info: change from the previous build: runs 101 -> 99, km 61.9 -> 61.8
- pass: ratings checked against the resort's own list  
  43 on the list, 60 matched, 21 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 23 ratings changed against the live map
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
