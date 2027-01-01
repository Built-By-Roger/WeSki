# Ski Juwel Alpbachtal-Wildschönau (juwel-alpbachtal-wildschonau)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**150 runs (32 named, 69.4 km), 22 lifts. 5 things to look at.**

- **LOOK**: 110 runs on the resort's list are not on the map  
  12, 15, 16, 17, 18, 19, 20, 21, 23, 24, 24b, 25, 26, 27, 28, 4, 41a, 44, 44a, 46, 46a, 46b, 47, 47a, 47b, 54, 55, 56, 57, 5a, 60, 62, 62a, 62b, 63, 66, 67, 67a, 68, 71, 72, 73, 74, 9, Abfahrt 2000, Abfahrt Kramsach, Ast Abfahrt, Baumgarten Abfahrt I, Baumgarten Abfahrt II, Brandach Abfahrt, Brandegg Abfahrt, FIS Abfahrt, Familien Abfahrt, Familien Abfahrt Reitherkogel, Galtenberg Abfahrt, Gipfel Abfahrt, Gipfel Abfahrt I, Gipfel Abfahrt I+II, Gipfel Abfahrt II, Gmah Abfahrt, Gmahkopf Abfahrt, Guggwiesenabfahrt, Hochberg Abfahrt, Hochmuth Schneise, Hohlriederalm Abfahrt, Hornboden Abfahrt, Inne (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: whole map moved 9 m west, 0 m north against the live map (shift_m)  
  no photo-cut scores: run align_trails.py <id> <src> --review
- **LOOK**: reachable from the base: 150 of 151 run pieces  
  not reachable: ['unnamed#99']
- **LOOK**: 2 runs climb more than 12 m  
  Baumgarten 13 m; 1 13 m
- info: 10 joins made automatically (look at the longest ones on the map)  
  None top ski 51 m; None top ski 53 m; None bottom ski 62 m; None top ski 79 m; None top ski 62 m; None bottom walk 97 m; None bottom walk 57 m; unnamed#18 ski 95 m; unnamed#14 ski 44 m; 3 ski 18 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (281978819, 85 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 8 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, flat black: 1, no rating: 1, run climbs: 3, run missing: 1, stub: 1
- info: same counts as the previous build
- info: the resort's outline relation/14300493 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  140 on the list, 37 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
