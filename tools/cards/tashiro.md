# 田代エリア, Tashiro Area (tashiro)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**26 runs (12 named, 16.5 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 25 of 26 run pieces  
  not reachable: ['unnamed#7']
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [138.7146, 36.8377, 138.779, 36.8598] to [138.7055, 36.8338, 138.7847, 36.8641]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tashiro Ropeway
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs tashiro
