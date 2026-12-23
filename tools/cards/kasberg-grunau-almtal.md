# Kasberg Grünau - Almtal (kasberg-grunau-almtal)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**78 runs (18 named, 24.4 km), 13 lifts. 2 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Fun Park (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 runs have a moved line against the live map; 3 must go back  
  #51707244: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:30248288, run:Jagerspitzhang, run:Sonnenhang; #30248258: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.18 -> 0.02: the new line follows the slope worse (the two signals disagree); #51707245: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Jagerspitz, run:30248278, run:Madlries-Abfahrt (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Verbindungsweg ski 42 m
- info: audit: run climbs: 1
- info: change from the previous build: km 24.5 -> 24.4
- info: the resort's outline relation/18701245 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  18 on the list, 27 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 78 of 78 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
