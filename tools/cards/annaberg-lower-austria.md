# Annaberg (annaberg-lower-austria)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**22 runs (15 named, 11.9 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 18 of 22 run pieces  
  not reachable: ['Piste', 'Schiweg']
- info: 2 joins made automatically (look at the longest ones on the map)  
  Piste top ski 81 m; Piste top walk 81 m
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs annaberg-lower-austria
