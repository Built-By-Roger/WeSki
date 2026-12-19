# ルスツリゾートスキー場, Rusutsu Resort (rusutsu)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**38 runs (38 named, 37.3 km), 18 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Rainbow 27 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Sky walk 44 m; East Gondola No.1 (bottom) ski 125 m; Tower Pair Lift (top) ski 142 m
- info: audit: run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): East Gondola No.1 (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tower Pair Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 38 of 38 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs rusutsu
