# King Pine (king-pine)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH_Umbagog_LiDAR_2016_D16 (gaps filled from NY_NH_Gaps_D24, ME_SouthCentral_B22, NH CT RiverNorthL6 2015, NH CT RiverNorthL6 P2 2015, ME NRCS-Lot4 2013, 10 m national elevation model (1/3 arc-second)).

**17 runs (17 named, 6.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Tubing Park Tow (bottom) ski 137 m; Bear Rug Carpet (top) ski 117 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Park Tow
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs king-pine
