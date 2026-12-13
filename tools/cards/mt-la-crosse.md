# Mt. La Crosse (mt-la-crosse)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_5County_B24 (gaps filled from WI_8County_2020_A20, MN_SE_Driftless_2021_B21, WI LaCrosse 2017, 10 m national elevation model (1/3 arc-second)).

**25 runs (19 named, 5.4 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mt-la-crosse
