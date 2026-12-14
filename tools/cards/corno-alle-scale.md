# Corno alle Scale (corno-alle-scale)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**24 runs (17 named, 16.7 km), 6 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Corno alle Scale
- **LOOK**: reachable from the base: 22 of 24 run pieces  
  not reachable: ['Cupolino', 'Duca degli Abruzzi']
- **LOOK**: 2 runs climb more than 12 m  
  Corno alle Scale 28 m; collegamento 42 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  collegamento ski 143 m; Snow Park ski 77 m
- info: audit: dead end: 2, no rating: 1, run climbs: 2
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs corno-alle-scale
