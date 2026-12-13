# Corralco (corralco)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**33 runs (33 named, 29.9 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Condorito, Nueva Bandurria
- info: 4 joins made automatically (look at the longest ones on the map)  
  Liebres Este ski 6 m; Liebres Este ski 12 m; Escuelita Oeste Adultos ski 15 m; Pumas Este ski 18 m
- info: audit: no rating: 2
- pass: reachable from the base: 33 of 33 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs corralco
