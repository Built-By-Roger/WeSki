# Peyragudes (peyragudes)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**74 runs (52 named, 42.4 km), 23 lifts. 4 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  Alouette, Col, Lumière basse, Lumière haute, Piste 007, retour Privilège (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 2 runs have a moved line against the live map; 2 must go back  
  #1341947831: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Aiglons; #1556731819: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 1 ratings changed against the live map  
  Dos du Géant: rating 0 -> 1 with no source and date in the official json "changes"
- info: 1 joins made automatically (look at the longest ones on the map)  
  Courbes de Serre Doumenge ski 23 m
- info: 6 run pieces hidden (not on the resort's list and not a link)  
  (no name) (314856862, 64 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (328128422, 51 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (174619528, 42 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (314856845, 31 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (314856850, 17 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (203579972, 11 m): unnamed piece, n
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: dead end: 1, steep green: 1, stub: 1
- info: change from the previous build: runs 77 -> 74, km 42.6 -> 42.4
- info: the resort's outline relation/2881648 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  49 on the list, 80 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 80 of 80 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
