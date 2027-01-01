# Sommet Saint-Sauveur (sommet-saint-sauveur)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**52 runs (39 named, 25.0 km), 8 lifts. 2 things to look at.**

- **LOOK**: 3 runs have a moved line against the live map; 3 must go back  
  #1442288586: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Côte 70 Ouest, run:Côte 71, run:L'Étoile, run:La Plagne, run:Saint-Sauveur, run:Transit La Plagne; #1443885764: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Dévaleuse, run:Pronto, run:Transit versant Sommet St-Sauveur; #1443885765: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: run:Chute, run:Côte 68 (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: change from the previous build: lifts 17 -> 8, km 25.2 -> 25.0  
  fewer lifts or named runs than before: compare before pushing
- info: 1 joins made automatically (look at the longest ones on the map)  
  Côte 69 bottom ski 76 m
- info: 3 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1442523102, 54 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1443885766, 45 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (1443885762, 44 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: lift missing: 3, no rating: 1
- info: the resort's outline relation/5365963 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  37 on the list, 65 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 9 of 9 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 55 of 55 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
