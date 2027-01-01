# Hirmentaz - Les Habères (hirmentaz-les-haberes)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**62 runs (29 named, 24.5 km), 19 lifts. 3 things to look at.**

- **LOOK**: 18 runs on the resort's list are not on the map  
  L'Écureuil, La 1964, La Combe, La Forêt, La Fougère, La Frastaz, La Grolle, Le Perce Neige, Le Replan, Les Alpages, Les Crêtes, Les Fontaines, Les Fourmis, Les Gentianes, Les Marmottes, Les Myrtilles, Les Routes, Piou Piou ESF (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #1557956864: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence (no photo-cut scores: run align_trails.py <id> <src> --review)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 52 m
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 1
- info: change from the previous build: runs 63 -> 62
- info: the resort's outline relation/5757153 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  40 on the list, 44 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
