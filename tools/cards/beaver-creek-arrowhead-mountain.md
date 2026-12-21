# Beaver Creek (Arrowhead Mountain) (beaver-creek-arrowhead-mountain)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**299 runs (163 named, 176.0 km), 25 lifts. 3 things to look at.**

- **LOOK**: 1 runs on the resort's list are not on the map  
  Gallagher Glade (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 2 runs climb more than 12 m  
  Lamplighter 17 m; Anderson Alley 20 m
- info: 11 joins made automatically (look at the longest ones on the map)  
  Bedstraw bottom ski 136 m; McCoy Skiway bottom walk 183 m; Holden Skiway bottom walk 240 m; Legacy bottom ski 120 m; Ridgepoint Skiway bottom walk 96 m; Saddleridge Way bottom ski 183 m; Sawbuck ski 41 m; Rihubarb Skiway ski 288 m; Bachelor Gulch Ski School ski 11 m; Dakota Skiway walk 140 m; Primrose ski 10 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1559005580, 38 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 2, flat black: 1, no rating: 1, run climbs: 2, stub: 18
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  150 on the list, 222 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 23 of 23 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 300 of 300 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
