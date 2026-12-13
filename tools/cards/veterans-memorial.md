# Veterans Memorial (veterans-memorial)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH_Coastal_2019_B19 (gaps filled from NH CT River North L6 p3 2015, NH CT RiverNorthL6 2015, 10 m national elevation model (1/3 arc-second)).

**19 runs (19 named, 2.8 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs veterans-memorial
