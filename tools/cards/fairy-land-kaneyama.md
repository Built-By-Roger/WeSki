# フェアリーランドかねやまスキー場, Fairy Land Kaneyama (fairy-land-kaneyama)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**5 runs (5 named, 4.6 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  第2リフト (top) ski 119 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 第３リフト
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 5 of 5 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs fairy-land-kaneyama
