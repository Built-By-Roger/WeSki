# Mount Zion (mount-zion)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_AshlandIronFlorence_2019_D19 (gaps filled from MI_FEMA_2019_C19, MI Ottawa NF 2017, 10 m national elevation model (1/3 arc-second)).

**16 runs (11 named, 3.7 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Tubing Hill
- info: audit: flat black: 1, no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Tow
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mount-zion
