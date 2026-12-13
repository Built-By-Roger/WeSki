# しらおスキー場, Shirao (shirao)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**9 runs (0 named, 6.1 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 95 m; unnamed#0 ski 119 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs shirao
