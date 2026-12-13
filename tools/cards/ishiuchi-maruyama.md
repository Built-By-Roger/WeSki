# 石打丸山スキー場, Ishiuchi Maruyama (ishiuchi-maruyama)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**44 runs (18 named, 16.5 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 89 m; Lift (bottom) ski 118 m
- info: audit: lift missing: 1, no rating: 9, run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: reachable from the base: 44 of 44 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ishiuchi-maruyama
