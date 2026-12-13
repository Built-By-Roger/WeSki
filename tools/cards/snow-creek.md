# Snow Creek (snow-creek)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MO_FEMANRCS_2020_D20 (gaps filled from MO_AR_2014_Lidar, MO_Northern_SEMO_2021_D21, KS_Statewide_2018_A18, 10 m national elevation model (1/3 arc-second)).

**16 runs (12 named, 1.9 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Holiday Bowl ski 7 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Twister
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs snow-creek
