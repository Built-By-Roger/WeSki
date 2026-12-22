# La Parva (la-parva)

Built 2026-12-22 by tools/pipeline.py. Terrain: reused from the work folder.

**99 runs (55 named, 50.9 km), 15 lifts. 4 things to look at.**

- **LOOK**: 8 runs on the resort's list are not on the map  
  Camino La Muela, Estadio Nevada, Estadio Quebrada Verde, Estadio Vegas Norte, Estadio Vegas Sur, Golondrina, La Muela Baja, Tórtolas Sur (draw them, or explain them in the official json: same_as / not_runs / elsewhere)
- **LOOK**: no lift list from the resort: put the trail map's lift names in the official json as "lifts"  
  without it a missing chair or area cannot be noticed (map_read.py notes: lines "Lift: <name>")
- **LOOK**: 38 ratings changed against the live map  
  La Paloma: rating 1 -> 2 with no source and date in the official json "changes"; Agua Viva: rating 1 -> 2 with no source and date in the official json "changes"; Pioneros: rating 2 -> 3 with no source and date in the official json "changes"; A Telesilla Fabres: rating 1 -> 2 with no source and date in the official json "changes"; La parva Chica: rating 0 -> 1 with no source and date in the official json "changes"; Quebrada las Flores: rating 1 -> 2 with no source and date in the official json "changes"; Lomo flores: rating 1 -> 2 with no source and date in the official json "changes"; Las vegas: rating 2 -> 3 with no source and date in the official json "changes"; Vegas Norte: rating 2 -> 3 
- **LOOK**: reachable from the base: 101 of 103 run pieces  
  not reachable: ['unnamed#88', 'unnamed#89']
- info: 19 joins made automatically (look at the longest ones on the map)  
  None bottom ski 64 m; 58 top ski 119 m; 58 bottom walk 228 m; Agua Viva bottom ski 90 m; El Don bottom walk 174 m; Quebrada Verde bottom ski 97 m; Cresta del Gallo bottom ski 201 m; Picaflor top ski 125 m; Choroy top ski 125 m; None top walk 158 m; Estadio Tórtolas top ski 43 m; La Muela Sur top walk 125 m; Estadio Tórtolas bottom ski 46 m; None top ski 107 m; La Muela Sur ski 336 m; Choroy ski 190 m; Tórtolas ski 153 m; Camino Fabres ski 84 m; A Telesilla Fabres walk 45 m
- info: 4 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1552430000, 390 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1552429999, 382 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1554277632, 159 m): unnamed piece, not on the resort's list, leads nowhere on it; (no name) (696792700, 74 m): unnamed piece, not on the resort's list, leads nowhere on it
- info: 1 lifts flagged for review were already on the previous build (checked then)
- info: audit: flat black: 2, run missing: 3
- info: same counts as the previous build
- info: the resort's outline relation/6559514 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: --offline: surround terrain, trees, land cover and lift and building details kept from the built map
- pass: ratings checked against the resort's own list  
  46 on the list, 81 matched, 0 corrected from OpenStreetMap
- pass: height gate: summit and base against the live map (limit 25 m)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
