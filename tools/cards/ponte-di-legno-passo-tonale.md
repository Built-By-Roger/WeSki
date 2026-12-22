# Ponte di Legno - Passo Tonale (ponte-di-legno-passo-tonale)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**102 runs (43 named, 55.6 km), 27 lifts. 3 things to look at.**

- **LOOK**: 3 runs on the resort's list are not on the map  
  Presanella I, San Bartolomeo, Serodine Gara (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: 1 ratings changed against the live map  
  Pegrà: rating 1 -> 2 with no source and date in the official json "changes"
- **LOOK**: change from the previous build: named 44 -> 43  
  fewer lifts or named runs than before: compare before pushing
- info: 6 joins made automatically (look at the longest ones on the map)  
  Pegrà top ski 212 m; Pegrà top ski 128 m; None top walk 115 m; None top ski 99 m; Contrabbandieri ski 7 m; Alpe Alta ski 3 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1260631056, 35 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: audit: flat black: 1, lift missing: 1, run missing: 1
- pass: ratings checked against the resort's own list  
  46 on the list, 73 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 29 of 29 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 103 of 103 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
