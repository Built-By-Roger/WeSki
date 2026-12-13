# Pine Mountain Ski Hill (pine-mountain-hill)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_Statewide_2021_B21 (gaps filled from WI_AshlandIronFlorence_2019_D19, MI_FEMA_2019_C19, 10 m national elevation model (1/3 arc-second)).

**36 runs (35 named, 9.3 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Bulldozer Hill (Pine Mountain Ski Jump) top ski 71 m; Bulldozer Hill (Pine Mountain Ski Jump) bottom ski 165 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (pine-mountain-hill: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pine-mountain-hill
