# Bergbahnen Werfenweng (bergbahnen-werfenweng)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**30 runs (12 named, 21.6 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Rosnerköpfl Talabfahrt top walk 176 m
- info: audit: dead end: 1, lift missing: 1, run climbs: 1
- info: the resort's outline relation/3569116 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.2521, 47.4508, 13.3063, 47.4812] to [13.2448, 47.4419, 13.3209, 47.4857]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bergbahnen-werfenweng
