# アライスノーリゾート, ARAI SNOW RESORT (arai-snow)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**14 runs (12 named, 15.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  ヴィレッジロード bottom walk 142 m; アンコール walk 23 m; Sanroku 1st Lift (top) ski 115 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs arai-snow
