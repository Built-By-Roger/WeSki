# Trollhaugen (trollhaugen)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_12County_B22 (gaps filled from MN_CentralMissRiver_B22, 10 m national elevation model (1/3 arc-second)).

**27 runs (27 named, 7.1 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snow Tubing Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs trollhaugen
