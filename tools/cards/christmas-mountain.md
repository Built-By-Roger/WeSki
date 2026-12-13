# Christmas Mountain (christmas-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_Statewide_2021_B21 (gaps filled from WI_8County_2020_A20, WI_Statewide_2019_A19, 10 m national elevation model (1/3 arc-second)).

**13 runs (12 named, 2.7 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Jim's Jump
- info: 5 joins made automatically (look at the longest ones on the map)  
  Comet top ski 78 m; Jim's Jump top ski 79 m; Double Trouble ski 105 m; Comet ski 84 m; Bunny Hill ski 7 m
- info: audit: no rating: 1
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (christmas-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs christmas-mountain
