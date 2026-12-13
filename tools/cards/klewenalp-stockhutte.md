# Klewenalp - Stockhütte (klewenalp-stockhutte)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**75 runs (14 named, 18.8 km), 20 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Beckenried-Klewenalp (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Luftseilbahn Egg-Hammen, Luftseilbahn Emmetten-Eggeli, Luftseilbahn Emmetten-Niederbauen, Luftseilbahn Waldi-Chalthütte
- pass: reachable from the base: 75 of 75 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs klewenalp-stockhutte
