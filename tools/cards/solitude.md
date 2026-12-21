# Solitude (solitude)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**95 runs (84 named, 52.8 km), 9 lifts. 3 things to look at.**

- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  Cathedral Cirque: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.58 -> 0.02: the new line follows the slope worse (the two signals disagree); moved 398 m at most, more than 70 m (it may be the next run); joins changed: run:Broadway, run:Buckeye Junior, run:Dynamite (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 3 runs climb more than 12 m  
  Wanderer 18 m; Memorial chutes 14 m; Crystal Point 13 m
- **LOOK**: change from the previous build: runs 102 -> 95, named 87 -> 84, km 57.5 -> 52.8  
  fewer lifts or named runs than before: compare before pushing
- info: 20 joins made automatically (look at the longest ones on the map)  
  Honeycomb Chutes top ski 113 m; Black Bess Chutes top walk 124 m; Black Bess Chutes top walk 116 m; Black Bess Chutes bottom ski 53 m; Black Bess Chutes top walk 133 m; Black Bess Chutes bottom ski 51 m; Evening Star top walk 201 m; Prince Of Wales top ski 80 m; Barrett's Glade top walk 70 m; Honeycomb Chutes top ski 55 m; Honeycomb Chutes top ski 55 m; Evergreen Chutes top ski 70 m; Highway to Heaven top ski 212 m; Black Bess Chutes walk 214 m; Honeycomb Chutes walk 241 m; Boundary Chutes ski 233 m; Barrett's Glade walk 151 m; No Man's Land ski 113 m; Dead Tree ski 103 m; Crystal Point ski 259 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Cathedral Cirque (permanent closure) (20618358881, 329 m): hidden by hand: The upper Cathedral Cirque lies inside the 'permanent area closure' the resort draws on its trail map, between the Summit Express and the Buckeye Junior and Black Forest trees. The OpenStreetMap line runs through it; it is cut from where Buckeye Junior leaves it to where Black Forest and Middle Slope start (safe side, edge not readable to a few metres).
- info: audit: flat black: 1, run climbs: 3, run missing: 2
- pass: ratings checked against the resort's own list  
  107 on the list, 138 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 10 of 10 on the map
- pass: resort areas mostly missing from the map: 0
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 96 of 96 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
