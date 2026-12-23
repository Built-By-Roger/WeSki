# Beaver Mountain (beaver-mountain)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**57 runs (48 named, 33.6 km), 6 lifts. 3 things to look at.**

- **LOOK**: 9 runs on the resort's list are not on the map  
  Blackforest, Citizen Kent's Tree's, Drive Up, Eezy-Peezy, Last Chance, To Dream Lift, Tunnel of Love, Wee Beav, Whooziwatzit (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Backside 38 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1184001498, 1085 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1184001497, 761 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1422867888, 664 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1184001504, 454 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, flat black: 1, no rating: 3, run climbs: 2
- info: same counts as the previous build
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  54 on the list, 79 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 61 of 61 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
