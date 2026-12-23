# Elm (elm)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**80 runs (15 named, 23.5 km), 8 lifts. 1 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- info: 2 joins made automatically (look at the longest ones on the map)  
  Talabfahrt Stalden bottom ski 45 m; Talabfahrt Stalden top ski 45 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1035416207, 52 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (884399931, 35 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1035416203, 29 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 1, run missing: 3, steep green: 1, stub: 3
- info: same counts as the previous build
- info: the resort's outline relation/9051526 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  15 on the list, 27 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 83 of 83 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
