# McIntyre (mcintyre)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH_Coastal_2019_B19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**17 runs (12 named, 2.0 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Quarry Glades
- info: audit: no rating: 5
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mcintyre
