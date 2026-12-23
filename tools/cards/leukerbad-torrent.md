# Leukerbad (Torrent) (leukerbad-torrent)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**45 runs (21 named, 27.1 km), 8 lifts. 3 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  Snowpark
- **LOOK**: 1 runs climb more than 12 m  
  Feuillerette 22 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 146 m; Feuillerette bottom ski 148 m; Feuillerette bottom ski 99 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (933788234, 238 m): unnamed piece, not on the resort's list, not joined to it
- info: audit: flat black: 1, no rating: 3, run climbs: 1, stub: 1
- info: change from the previous build: runs 47 -> 45, km 27.4 -> 27.1
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 23 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 46 of 46 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
