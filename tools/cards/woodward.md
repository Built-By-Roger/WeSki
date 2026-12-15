# Woodward (woodward)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS UT_StatewideNCentral_2020_A20 (gaps filled from NV_USFSR4_D23, UT_FEMAHQ_2018_D18, UT Central QL1 B1 2018, 10 m national elevation model (1/3 arc-second)).

**9 runs (7 named, 2.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Front Line bottom ski 57 m; T2 (top) ski 126 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs woodward
