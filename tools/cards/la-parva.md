# La Parva (la-parva)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**101 runs (55 named, 51.1 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 101 of 103 run pieces  
  not reachable: ['unnamed#96', 'unnamed#97']
- info: 19 joins made automatically (look at the longest ones on the map)  
  None bottom ski 64 m; Quebrada Verde bottom ski 97 m; Cresta del Gallo bottom ski 201 m; 58 top ski 119 m; 58 bottom walk 228 m; Agua Viva bottom ski 90 m; El Don bottom walk 174 m; Estadio Tórtolas top ski 43 m; La Muela Sur top walk 125 m; Estadio Tórtolas bottom ski 46 m; Picaflor top ski 125 m; Choroy top ski 125 m; None top ski 107 m; None top walk 158 m; La Muela Sur ski 336 m; Choroy ski 190 m; Tórtolas ski 153 m; Camino Fabres ski 84 m; A Telesilla Fabres walk 45 m
- info: 2 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1552430000, 390 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1552429999, 382 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: run missing: 3
- info: the resort's outline relation/6559514 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-70.2977, -33.3419, -70.2545, -33.3138] to [-70.3033, -33.3467, -70.2491, -33.3058]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs la-parva
