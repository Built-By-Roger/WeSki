# Estació d'Esquí Baqueira-Beret (estacio-d-esqui-baqueira-beret)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**174 runs (130 named, 153.7 km), 36 lifts. 2 things to look at.**

- **LOOK**: 1 ratings changed against the live map  
  Arríu dera Serra: rating 3 -> 0 with no source and date in the official json "changes"
- **LOOK**: 1 runs climb more than 12 m  
  Colhet de Marimanha 17 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Garia ski 93 m; Arríu dera Serra ski 3 m
- info: 2 lifts flagged for review were already on the previous build (checked then)
- info: audit: overlap: 1, run climbs: 2, stub: 1
- info: same counts as the previous build
- info: the resort's outline relation/2924735 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: ratings checked against the resort's own list  
  115 on the list, 200 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 29 of 29 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 174 of 174 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
