# Pila ski (pila)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**100 runs (44 named, 55.1 km), 16 lifts. 3 things to look at.**

- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #44581883: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Couis 2, run:Grimondet, run:Lo Goil; #1544579284: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 runs climb more than 12 m  
  Couis 1 15 m
- **LOOK**: change from the previous build: runs 103 -> 100, named 45 -> 44, km 55.6 -> 55.1  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  Couis 1 top ski 80 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  Half Pipe (107695218, 248 m): hidden by hand: a 248 m OpenStreetMap run (ref 21) beside the Snowpark; there is no piste 21 and no half pipe on the resort's report, its skirama list or its 2025-26 printed map
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: run climbs: 1
- info: the resort's outline relation/3545279 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  31 on the list, 60 matched, 2 corrected from OpenStreetMap
- pass: lifts on the resort's list: 15 of 15 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 101 of 101 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
