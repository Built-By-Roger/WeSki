# ブルーリゾート乗鞍, Blue Resort Norikura (blue-norikura)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**23 runs (0 named, 13.5 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 20 of 23 run pieces  
  not reachable: ['unnamed#12', 'unnamed#13', 'unnamed#14']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 105 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): かもしかリフト, 休暇村第1ペアリフト, 休暇村第2ペアリフト
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs blue-norikura
