# Czarna Góra (czarna-gora)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**30 runs (7 named, 10.9 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 28 of 30 run pieces  
  not reachable: ['E', 'F FIS']
- info: 1 joins made automatically (look at the longest ones on the map)  
  E ski 8 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Proca
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (czarna-gora: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs czarna-gora
