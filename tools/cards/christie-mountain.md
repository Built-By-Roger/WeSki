# Christie Mountain (christie-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_BrownRusk_2020_B20 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**27 runs (27 named, 6.2 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Chipmunk bottom ski 50 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (christie-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs christie-mountain
