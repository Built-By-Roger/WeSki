# Horský resort Buková hora (horsky-bukova-hora)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**12 runs (7 named, 5.1 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Dětská 18 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Svitavská bottom walk 137 m
- info: audit: run climbs: 1
- info: the resort's outline relation/17566026 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs horsky-bukova-hora
