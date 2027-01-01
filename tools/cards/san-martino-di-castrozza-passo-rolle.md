# San Martino di Castrozza - Passo Rolle (san-martino-di-castrozza-passo-rolle)

Built 2026-12-22 by tools/pipeline.py. Terrain: rebuilt from the existing map (no download).

**61 runs (36 named, 43.6 km), 21 lifts. 6 things to look at.**

- **LOOK**: 4 runs on the resort's list are not on the map  
  Dolomia Fun slope, Fantasia 2000, Larici, Prà Nasse (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #202673293: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Rolle, run:Rolle 2 (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: 2 ratings changed against the live map  
  Ferrari II: rating 1 -> 0 with no source and date in the official json "changes"; Paradiso 2: rating 2 -> 1 with no source and date in the official json "changes"
- **LOOK**: reachable from the base: 36 of 63 run pieces  
  not reachable: ['Castellazzo 1', 'Castellazzo 2', 'Castellazzo 3', 'Cimon', 'Col Verde', 'Ferrari I', 'Ferrari II', 'Fiamme Gialle', 'Paradiso 1', 'Paradiso 2', 'Raccordo Paradiso', 'Rolle 1', 'Rolle 2', 'Tiri Skiweg', 'unnamed#47', 'unnamed#48', 'unnamed#49', 'unnamed#52', 'unnamed#53', 'unnamed#54', 'unnamed#58', 'unnamed#59', 'unnamed#61']
- **LOOK**: change from the previous build: runs 65 -> 61, km 44.0 -> 43.6  
  fewer lifts or named runs than before: compare before pushing
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 47 m; unnamed#31 ski 196 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1004687898, 184 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (906480296, 98 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 3 lifts flagged for review were already on the previous build (checked then)
- pass: ratings checked against the resort's own list  
  36 on the list, 59 matched, 2 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
