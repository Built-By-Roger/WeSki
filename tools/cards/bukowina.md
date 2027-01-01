# Буковель, Bukowina (bukowina)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**115 runs (69 named, 57.4 km), 27 lifts. 5 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  14B, D, S (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 runs have a moved line against the live map; 1 must go back  
  #413120126: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:7, run:7A, run:9A, run:J (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 runs climb more than 12 m  
  2C 13 m; 7C 12 m
- **LOOK**: change from the previous build: runs 123 -> 115, km 57.8 -> 57.4  
  fewer lifts or named runs than before: compare before pushing
- info: 6 joins made automatically (look at the longest ones on the map)  
  2A bottom ski 67 m; 2A top ski 39 m; None top ski 46 m; E bottom ski 63 m; None top ski 67 m; None bottom ski 165 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1393003359, 174 m): unnamed piece, not on the resort's list, not joined to it; (no name) (413175355, 51 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (413337355, 32 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (554515025, 20 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (145051329, 14 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 1, run climbs: 2, stub: 2
- pass: ratings checked against the resort's own list  
  66 on the list, 63 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 120 of 120 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
