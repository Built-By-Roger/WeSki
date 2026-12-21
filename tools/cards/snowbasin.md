# Snowbasin (snowbasin)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**171 runs (124 named, 94.9 km), 13 lifts. 5 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  Needles Cirque, Powder Puff (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 4 runs have a moved line against the live map; 3 must go back  
  #1316054942: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Main Street, run:Sun King, run:The Walrus; #1375594333: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Littlecat, run:School Hill, run:Squirrel; #1375634419: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Beaver Slide, run:Eas A Long, run:Ease-a-long (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: reachable from the base: 182 of 185 run pieces  
  not reachable: ['Blackbird', 'Kiko', 'Porky Nose']
- **LOOK**: 3 runs climb more than 12 m  
  Mt. Ogden Bowl 19 m; No Name 34 m; Middle Bowl Cirque 21 m
- **LOOK**: change from the previous build: runs 185 -> 171, named 137 -> 124, km 98.7 -> 94.9  
  fewer lifts or named runs than before: compare before pushing
- info: 14 named runs are hidden on one plain-text source  
  Blackbird, Kiko, Taxman, Let It Be, Porky Nose, Race Start Chute 1, Race Start Chute 2, Race Start Chute 3, Arrowhead, Flamingo, Sister's Ridge, Sister's Bowl Traverse, Monkey Tree, Mt. Ogden Chute
- info: 24 joins made automatically (look at the longest ones on the map)  
  Lower Pyramids bottom walk 304 m; Blackbird bottom ski 117 m; Mt. Ogden Chute top walk 193 m; Race Start Chute 1 top ski 43 m; Race Start Chute 1 bottom ski 53 m; Porky Nose bottom ski 112 m; Race Start Chute 2 top ski 39 m; Race Start Chute 2 bottom ski 42 m; Race Start Chute 3 top ski 46 m; Race Start Chute 3 bottom ski 42 m; Flamingo top ski 44 m; Flamingo bottom ski 42 m; Sister's Ridge top walk 77 m; Monkey Tree top walk 73 m; Taxman bottom ski 60 m; Let It Be bottom walk 124 m; Mt. Ogden Chute walk 194 m; Race Start Chute 1 ski 227 m; Middle Bowl Cirque walk 101 m; Taxman ski 326 m; Monkey Tree ski 194 m; Arrowhead ski 73 m; Race Start Chute 3 ski 193 m; Magic carpet (bottom) ski 148 m
- info: 14 run pieces hidden (not on the resort's list and not a link)  
  Sister's Bowl Traverse (1316054944, 1145 m): hidden by hand: Line in Sister's Bowl named in OpenStreetMap only; not on the resort's trail list (mountain report, 2026-12-20) and not drawn on the 2025-26 trail map; Kiko (1468805001, 335 m): hidden by hand: Line in Needles Cirque named in OpenStreetMap only; not on the resort's trail list (mountain report, 2026-12-20) and not drawn on the 2025-26 trail map; Mt. Ogden Chute (1468804997, 258 m): hidden by hand: Line in Mt. Ogden Bowl named in OpenStr
- info: audit: dead end: 1, flat black: 1, no rating: 1, run climbs: 4
- pass: ratings checked against the resort's own list  
  118 on the list, 197 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 11 of 13 on the map  
   Small lifts not on the map: Grizzly Carpet, Wildflower Carpet
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 4 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
