# Grindelwald First (grindelwald-first)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**53 runs (28 named, 40.1 km), 13 lifts. 3 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  10 Hohwald - Bärgelegg, 22 Grindel, 22 Stählisboden - Mühlebach, 3 Üsserbärgel, 4 Tirrli, 7 Faxhubel Ost (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #254635064: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Hambiel (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Halfpipe
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom ski 63 m; 21 Stählisboden-Kirche bottom ski 112 m; 13 ski 11 m; Pfingsteggbahn (bottom) ski 112 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (254635063, 166 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1234869211, 125 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 3 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 2, stub: 2
- info: change from the previous build: runs 52 -> 53
- info: the resort's outline relation/3412583 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  26 on the list, 36 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 8 of 8 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
