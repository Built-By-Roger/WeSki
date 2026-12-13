# Alpine Valley (alpine-valley-ohio)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS OH_Statewide_Phase1_2019_B19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**9 runs (9 named, 2.6 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  322 Park
- info: 3 joins made automatically (look at the longest ones on the map)  
  The Meadow bottom ski 39 m; 322 Park bottom ski 41 m; 322 Park ski 47 m
- info: audit: lift missing: 1, no rating: 1
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs alpine-valley-ohio
