# 赤倉観光リゾートスキー場, Akakura Kanko (akakura-kanko)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**11 runs (9 named, 11.4 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 9 of 11 run pieces  
  not reachable: ['unnamed#8', 'unnamed#9']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 119 m
- info: audit: run missing: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift, チャンピオン第3クワッド, ホテル第5クワッド
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs akakura-kanko
