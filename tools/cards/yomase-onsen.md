# よませ温泉スキー場, Yomase Onsen (yomase-onsen)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**14 runs (10 named, 7.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: dead end: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 第3連絡ペア
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs yomase-onsen
