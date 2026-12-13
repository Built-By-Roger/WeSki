# 涞源七山滑雪场 (resort-hebei-b2201b)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (9 named, 5.1 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 9 joins made automatically (look at the longest ones on the map)  
  M3 top ski 42 m; B2 top ski 43 m; B2 bottom ski 45 m; M5 bottom ski 61 m; M2 ski 33 m; M2 ski 46 m; B2 ski 135 m; B4 ski 38 m; Lift (bottom) ski 141 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-hebei-b2201b
