# Northeast Slopes (northeast-slopes)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS VT_Statewide_A23 (gaps filled from VT Connecticut River 2016, VT E Vermont L2 2014, 10 m national elevation model (1/3 arc-second)).

**17 runs (14 named, 2.9 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Easy Street ski 2 m
- info: audit: no rating: 3
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (northeast-slopes: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs northeast-slopes
