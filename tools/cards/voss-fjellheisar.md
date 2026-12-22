# Voss Resort Fjellheisar (voss-fjellheisar)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**60 runs (17 named, 22.9 km), 11 lifts. 3 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Badnakrokjen, Grevlesløypa, Hangurscrossen, Tealøypa (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 3 joins made automatically (look at the longest ones on the map)  
  3 Alphacrossen top walk 90 m; 23 Selftimer slope top ski 42 m; 23 Selftimer slope bottom ski 45 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (902138056, 1063 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1348055353, 48 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, stub: 2
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  20 on the list, 19 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
