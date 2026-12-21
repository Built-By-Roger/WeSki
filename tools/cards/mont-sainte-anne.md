# Mont-Sainte-Anne (mont-sainte-anne)

Built 2026-12-20 by tools/pipeline.py. Terrain: reused from the work folder.

**80 runs (70 named, 70.4 km), 9 lifts. 1 things to look at.**

- **LOOK**: 2 runs on the resort's list are not on the map  
  L'Envolée, La Passe à Alex (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Le Canyon bottom ski 64 m; La Connexion top ski 45 m; La Bête ski 73 m
- info: audit: flat black: 1, no rating: 1
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  72 on the list, 128 matched, 1 corrected from OpenStreetMap
- pass: lifts on the resort's list: 9 of 9 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 80 of 80 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
