# Les Mosses (les-mosses)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**44 runs (24 named, 25.7 km), 14 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  None top ski 42 m; None top ski 42 m; L'Arsat ski 297 m; unnamed#25 ski 96 m; L'Arsat ski 10 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baby-Lift, La Mossette, Les Eraisis, Pra Cornet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 44 of 44 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs les-mosses
