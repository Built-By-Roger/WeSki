# Wild Mountain (wild-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MN_CentralMissRiver_B22 (gaps filled from WI_12County_B22, 10 m national elevation model (1/3 arc-second)).

**17 runs (17 named, 5.5 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  You Asked For It bottom ski 52 m; Back Stage Rope Tow (bottom) ski 115 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs wild-mountain
