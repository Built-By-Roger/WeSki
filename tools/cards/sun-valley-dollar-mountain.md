# Sun Valley - Dollar Mountain (sun-valley-dollar-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID_SouthernGaps_D23 (gaps filled from ID_SouthernID_2018_D19, 10 m national elevation model (1/3 arc-second)).

**30 runs (22 named, 13.4 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 1, steep green: 1
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sun-valley-dollar-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sun-valley-dollar-mountain
