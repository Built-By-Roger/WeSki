# Sestriere (sestriere)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**143 runs (45 named, 58.2 km), 22 lifts. 2 things to look at.**

- **LOOK**: 6 runs on the resort's list are not on the map  
  Alpina, Bimbo bassa, Racc Uovo d'Oro, ST Baby, Var. Baby SX, Variante Edoardo (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 141 of 145 run pieces  
  not reachable: ["Strada militare del Colle dell'Assietta"]
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top walk 146 m; Strada militare del Colle dell'Assietta bottom ski 212 m; unnamed#94 ski 56 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1131862979, 197 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1551006643, 49 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: 5 lifts flagged for review were already on the previous build (checked then)
- info: audit: stub: 7
- info: change from the previous build: named 39 -> 45
- pass: ratings checked against the resort's own list  
  48 on the list, 50 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 17 of 17 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
