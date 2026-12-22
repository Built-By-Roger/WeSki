# La Thuile ski (la-thuile)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**140 runs (54 named, 75.2 km), 19 lifts. 4 things to look at.**

- **LOOK**: 17 runs on the resort's list are not on the map  
  Eaux Rousses, Fourclaz Bassa, La Nouva Bassa, Liaison Alta, Liaison Bassa, Pont Serrand, Ponteilles Alta, Ponteilles Bassa, Pousaz, Promenade Alta, Promenade Bassa, Raccordo, San Bernardo Alta, San Bernardo Bassa, Touriasse Alta, Touriasse Bassa, Variante Belvedere (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 3 runs have a moved line against the live map; 3 must go back  
  #918215942: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; fall-line score 0.51 -> 0.00: the new line follows the slope worse (the two signals disagree); joins changed: run:Nouva; #1234964967: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; #1234973430: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Magic carpet, run:1234973431, run:Edelweiss, run:Golette (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 4 runs climb more than 12 m  
  Combemar 16 m; Arnouvaz 14 m; Corellaz 26 m; Raccordo Diretta-San Bernardo 44 m
- **LOOK**: change from the previous build: runs 144 -> 140, named 55 -> 54, km 75.5 -> 75.2  
  fewer lifts or named runs than before: compare before pushing
- info: 2 joins made automatically (look at the longest ones on the map)  
  19 top ski 117 m; Tre alta ( World Cup start) top walk 190 m
- info: audit: no rating: 4, run climbs: 6, run missing: 2, stub: 3
- info: the resort's outline relation/5752851 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  53 on the list, 79 matched, 6 corrected from OpenStreetMap
- pass: lifts on the resort's list: 17 of 17 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 140 of 140 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
