# Area Sciistica Schia Monte Caio (sciistica-schia-monte-caio)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (13 named, 12.4 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Raccordo Canneto Costagrande top ski 201 m; Prato dei Pomi walk 121 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Prato Grosso
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sciistica-schia-monte-caio
