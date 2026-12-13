# Weißsee Gletscherwelt (weisee-gletscherwelt)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**32 runs (0 named, 13.8 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top walk 182 m; unnamed#0 ski 11 m; unnamed#28 walk 77 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs weisee-gletscherwelt
