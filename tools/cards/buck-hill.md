# Buck Hill (buck-hill)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MN_CentralMissRiver_B22 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**17 runs (15 named, 3.3 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  The Knob ski 55 m
- info: audit: no rating: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snow Tubing Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs buck-hill
