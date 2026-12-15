# 上越国際, Joetsu International, Jōetsu kokusai (joetsu-international-joetsu-kokusai)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**51 runs (5 named, 23.0 km), 19 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 42 of 51 run pieces  
  not reachable: ['unnamed#10', 'unnamed#11', 'unnamed#12', 'unnamed#4', 'unnamed#5', 'unnamed#6', 'unnamed#7', 'unnamed#8', 'unnamed#9']
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 66 m; unnamed#5 ski 21 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Touma No. 1 Romance Lift, Touma No. 3 Romance Lift, Touma No. 4 Quad Lift, Touma No. 5 Romance Lift, 当間第2ロマンスリフト
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs joetsu-international-joetsu-kokusai
