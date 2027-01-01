# Big Sky (big-sky)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**537 runs (336 named, 255.9 km), 40 lifts. 3 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Launcher Road, Ore Cart (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Headwaters Hiking Area 20 m
- info: 35 joins made automatically (look at the longest ones on the map)  
  Three Moons top walk 68 m; Upper Pinnacles top ski 53 m; Whitetail top walk 41 m; Firehole top walk 71 m; Hellroaring top walk 66 m; Gambler top ski 47 m; Dodgeball top ski 86 m; Dodgeball top ski 56 m; Dodgeball bottom ski 86 m; Diamond Hitch top ski 139 m; None bottom walk 176 m; Dodgeball bottom ski 56 m; None top walk 210 m; Papa Bear top ski 149 m; Orbit top ski 65 m; Trident top walk 44 m; Trident bottom ski 51 m; Double Direct top walk 74 m; Summit Direct top ski 43 m; Summit Direct bottom ski 41 m; Tears top walk 67 m; Kastle Rock (A-Z) bottom walk 85 m; Zucchini Patch top ski 42 m; Zucchini Patch bottom ski 39 m; 0-3 Cache Trees top ski 42 m; Upper A-Z Chutes ski 327 m; Headwaters H
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1461366088, 21 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1461366090, 9 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1461366089, 6 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 9 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 2, lift missing: 1, no rating: 2, run climbs: 1, run missing: 3, stub: 3
- info: change from the previous build: runs 534 -> 537, named 331 -> 336, km 255.3 -> 255.9
- pass: ratings checked against the resort's own list  
  285 on the list, 489 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 39 of 39 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 runs have a moved line against the live map; 0 must go back
- pass: reachable from the base: 540 of 540 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
