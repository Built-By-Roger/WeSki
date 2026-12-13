# Snow Trails (snow-trails)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS OH_Statewide_Phase1_2019_B19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**14 runs (14 named, 3.9 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Tubing Park
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs snow-trails
