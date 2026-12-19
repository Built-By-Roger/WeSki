# Snow Ridge (snow-ridge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_Hudson_D22 (gaps filled from NY_FEMAR2_Central_2018_D19, NY FEMA R2 B1 2016, 10 m national elevation model (1/3 arc-second)).

**33 runs (32 named, 13.5 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Snow Pocket
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 33 of 33 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs snow-ridge
