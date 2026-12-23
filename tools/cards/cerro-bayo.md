# Cerro Bayo (cerro-bayo)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**44 runs (31 named, 20.2 km), 13 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom walk 86 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1362076075, 323 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (294553159, 105 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: no rating: 1
- info: change from the previous build: runs 47 -> 44, km 20.4 -> 20.2
- pass: ratings checked against the resort's own list  
  22 on the list, 32 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 46 of 46 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
