# 志賀高原 横手山スキー場, Shiga Kogen Yokoteyama (shiga-kogen-yokoteyama)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**23 runs (12 named, 13.2 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 22 of 23 run pieces  
  not reachable: ['Kumanoyu - Yokoteyama Connection Course']
- info: 1 joins made automatically (look at the longest ones on the map)  
  National Route 292 top ski 52 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Maeyama Summer Lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (shiga-kogen-yokoteyama: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs shiga-kogen-yokoteyama
