# Las Leñas (las-lenas)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**41 runs (33 named, 35.2 km), 13 lifts. 3 things to look at.**

- **LOOK**: 10 runs on the resort's list are not on the map  
  Camino de verano, Caris II, Itinerario Collar, Itinerario Juno, Itinerario Mercurio, La Cascada, Selene, Urano I, Urano II, Variante de Apolo (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 1 shown runs rated by guess  
  Neptuno I
- info: 5 joins made automatically (look at the longest ones on the map)  
  Minerva II bottom ski 56 m; Minerva III - Vulcanito bottom ski 86 m; Marte top ski 156 m; Conexión Marte - Iris ski 6 m; Caris - Minerva walk 14 m
- info: audit: flat black: 2
- info: same counts as the previous build
- pass: ratings checked against the resort's own list  
  40 on the list, 58 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: reachable from the base: 41 of 41 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
