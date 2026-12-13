# Red Lodge Mountain (red-lodge-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MT_Statewide_Phase5_D23 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**65 runs (57 named, 38.4 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: lift missing: 1, run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 65 of 65 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (red-lodge-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs red-lodge-mountain
