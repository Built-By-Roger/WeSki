# Jakobshorn (jakobshorn)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**95 runs (16 named, 37.1 km), 17 lifts. 3 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Bräma Abfahrt, Jatz Abfahrt (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs climb more than 12 m  
  Müli 16 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  None bottom ski 86 m; None bottom ski 67 m; unnamed#68 ski 135 m; Jakobshornbahn Sektion 1 (bottom) ski 128 m; Magic carpet (top) ski 116 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1348694949, 107 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (103548297, 66 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (51780514, 35 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1348694961, 30 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1348694980, 21 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 7 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 1, run climbs: 2, steep green: 1, stub: 8
- info: same counts as the previous build
- info: the resort's outline relation/9326272 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  14 on the list, 18 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 100 of 100 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
