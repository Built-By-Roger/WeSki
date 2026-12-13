# Powder King Mountain (powder-king-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**42 runs (40 named, 35.8 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Elevator Shaft (out of bounds) top ski 228 m; Elevator Shaft (out of bounds) bottom walk 180 m
- info: audit: lift missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs powder-king-mountain
