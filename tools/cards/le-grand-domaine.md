# Le Grand Domaine (le-grand-domaine)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**249 runs (111 named, 129.1 km), 56 lifts. 6 things to look at.**

- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #663465906: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:La Perelle, run:la Route du Tour; #1433988447: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Gollet, run:Chemin des Pirates (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 ratings changed against the live map  
  Woualand Cross: rating 1 -> 2 with no source and date in the official json "changes"
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Free ride du Riondet 18 m
- **LOOK**: change from the previous build: runs 270 -> 249, km 130.2 -> 129.1  
  fewer lifts or named runs than before: compare before pushing
- info: 6 joins made automatically (look at the longest ones on the map)  
  Woualand Cross top ski 59 m; la Route du Tour top ski 41 m; None bottom ski 88 m; Côte Soleil top ski 60 m; unnamed#251 ski 76 m; Tapis 2 (bottom) ski 148 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1434316381, 91 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (661482651, 52 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (661482652, 37 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1223289856, 33 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1432318468, 10 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 7 lifts flagged for review were already on the previous build (checked then)
- info: audit: no rating: 11, run climbs: 1, run missing: 5, stub: 3
- info: the resort's outline relation/5993118 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  87 on the list, 149 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 254 of 254 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
