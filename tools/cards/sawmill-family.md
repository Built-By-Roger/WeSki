# Ski Sawmill Family (sawmill-family)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS PA_17County_D24 (gaps filled from PA_Northcentral_2019_B19, PA South Central B2 2017, 10 m national elevation model (1/3 arc-second)).

**12 runs (11 named, 3.2 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Ripsaw ski 86 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tall Tale Tubing Park
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sawmill-family
