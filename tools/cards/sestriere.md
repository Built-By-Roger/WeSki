# Sestriere (sestriere)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**143 runs (39 named, 58.2 km), 22 lifts. 3 things to look at.**

- **LOOK**: 12 runs on the resort's list are not on the map  
  2, 61, 67, 8, Alpina, Baby SX bis, Bd Cit Roc, Bimbo bassa, Racc Uovo d'Oro, ST Baby, Var. Baby SX, Variante Edoardo (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 runs have a moved line against the live map; 1 must go back  
  #1123874848: no photo-cut score (no photo, or --cut missing): the move has no visible-cut evidence; joins changed: lift:Anfiteatro, run:531621972, run:760701250, run:Area Tappeto Anfiteatro (no photo-cut scores: run align_trails.py <id> <src> --review)
- **LOOK**: reachable from the base: 141 of 145 run pieces  
  not reachable: ["Strada militare del Colle dell'Assietta"]
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top walk 146 m; Strada militare del Colle dell'Assietta bottom ski 212 m; unnamed#94 ski 56 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1131862979, 197 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1551006643, 49 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 5
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  48 on the list, 42 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 18 of 18 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 2 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
