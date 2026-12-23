# Skigebiet Heuberg Arena/Walmendingerhorn (heuberg-arena-walmendingerhorn)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**74 runs (20 named, 30.1 km), 15 lifts. 3 things to look at.**

- **LOOK**: 5 runs on the resort's list are not on the map  
  Burmi-Abfahrt, Hirschegg-Mittelberg-Gleitweg, Jedermannpiste, Mittelberg-Hirschegg Gleitweg, Schlössle Abfahrt (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #33242992: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Ski-Kuli Parsenn, run:103057921 (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 runs climb more than 12 m  
  Talabfahrt Walmendingerhorn 14 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 123 m
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 1
- info: change from the previous build: runs 75 -> 74, km 30.3 -> 30.1
- info: the resort's outline relation/18841710 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  22 on the list, 33 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 14 of 14 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 74 of 74 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
