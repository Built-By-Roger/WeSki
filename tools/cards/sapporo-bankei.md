# さっぽろばんけいスキー場, Sapporo Bankei (sapporo-bankei)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**29 runs (16 named, 9.3 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#10 ski 1 m; unnamed#14 ski 73 m
- info: audit: no rating: 5
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sapporo-bankei
