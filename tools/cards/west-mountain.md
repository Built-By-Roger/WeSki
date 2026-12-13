# West Mountain (west-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_Hudson_D22 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**25 runs (25 named, 9.7 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 5 joins made automatically (look at the longest ones on the map)  
  Holy Mackerel bottom ski 45 m; Frolic bottom walk 71 m; Gnar Wall bottom ski 45 m; Brandt Pass bottom ski 67 m; A.O.A ski 3 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (west-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs west-mountain
