# Ski Morin Heights (morin-heights)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**42 runs (32 named, 14.0 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Accès bottom ski 45 m; Accès bottom walk 138 m; Accès bottom ski 45 m; unnamed#18 ski 6 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 42 of 42 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs morin-heights
