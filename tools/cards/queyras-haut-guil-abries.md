# Queyras - Haut-Guil (Abriès) (queyras-haut-guil-abries)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**58 runs (21 named, 25.5 km), 8 lifts. 3 things to look at.**

- **LOOK**: 12 runs on the resort's list are not on the map  
  Brune, Colette, Draye, La Drayette, La Rousine, La jonction de l'étang, Lauze, Raccord haut, Ruibon, Stade, Vallon, Viso (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: reachable from the base: 57 of 58 run pieces  
  not reachable: ['Les Marmottes']
- **LOOK**: 1 runs climb more than 12 m  
  Drayette 12 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  Rousine top walk 74 m; Valpreveyre bottom ski 42 m; Valpreveyre top ski 42 m; Rousine bottom ski 131 m
- info: audit: run climbs: 1, stub: 5
- info: change from the previous build: runs 56 -> 58
- info: the resort's outline relation/4522202 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  28 on the list, 30 matched, 0 corrected from OpenStreetMap
- pass: lifts on the resort's list: 6 of 6 on the map
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 1 ratings changed against the live map
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
