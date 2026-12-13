# Vitosha (vitosha)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (14 named, 16.8 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 15 of 17 run pieces  
  not reachable: ['Cherni vrah', 'Булеварда']
- info: 2 joins made automatically (look at the longest ones on the map)  
  Diagonal 1 bottom ski 51 m; Ski route Aleko bottom ski 89 m
- info: audit: dead end: 1, lift missing: 5, run climbs: 1
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs vitosha
