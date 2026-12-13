# Beaver Creek (Arrowhead Mountain) (beaver-creek-arrowhead-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: reused from the work folder.

**292 runs (163 named, 175.7 km), 25 lifts. 4 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  4 About It, Gallagher Glade (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 2 runs climb more than 12 m  
  Lamplighter 17 m; Anderson Skiway 20 m
- info: 11 joins made automatically (look at the longest ones on the map)  
  Bedstraw bottom ski 136 m; McCoy Skiway bottom walk 183 m; Holden Skiway bottom walk 240 m; Legacy bottom ski 120 m; Ridgepoint Skiway bottom walk 96 m; Saddleridge Way bottom ski 183 m; Sawbuck ski 41 m; Rihubarb Skiway ski 288 m; Bachelor Gulch Ski School ski 11 m; Dakota Skiway walk 140 m; Primrose ski 10 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1560959176, 45 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1560959177, 45 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1559823259, 39 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1559005580, 38 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1559823257, 15 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 2, no rating: 1, run climbs: 2, stub: 18
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  158 on the list, 233 matched, 0 corrected from OpenStreetMap
- pass: reachable from the base: 297 of 297 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
