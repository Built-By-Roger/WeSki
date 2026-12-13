# Giants Ridge (giants-ridge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MN_RainyLake_2020_B20 (gaps filled from MN_LakeSuperior_2021_B21, 10 m national elevation model (1/3 arc-second)).

**35 runs (35 named, 11.0 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Helsinki top ski 39 m; Nagano top ski 39 m; Lower Olympic Valley bottom ski 44 m; Nagano ski 55 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snow Tubing Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs giants-ridge
