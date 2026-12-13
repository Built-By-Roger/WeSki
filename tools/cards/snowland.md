# Snowland (snowland)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS UT_FEMA_FS_FlamingGorge_2020_B20 (gaps filled from UT_StatewideNCentral_2020_A20, UT Sanpete 2018, 10 m national elevation model (1/3 arc-second)).

**15 runs (14 named, 7.2 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs snowland
