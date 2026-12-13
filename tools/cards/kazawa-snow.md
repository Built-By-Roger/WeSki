# 鹿沢スノーエリア, Kazawa Snow Area (kazawa-snow)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**13 runs (0 named, 5.9 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  カマン第１クワッドリフト (top) ski 120 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): カマン第１クワッドリフト, 第３リフト
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (kazawa-snow: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs kazawa-snow
