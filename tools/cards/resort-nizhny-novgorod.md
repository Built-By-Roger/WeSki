# Горнолыжный комплекс "Хабарское" (resort-nizhny-novgorod)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (12 named, 4.6 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 13 of 14 run pieces  
  not reachable: ['Учебный склон']
- info: 1 joins made automatically (look at the longest ones on the map)  
  7 ski 69 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet, Surface lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (resort-nizhny-novgorod: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs resort-nizhny-novgorod
