# Mount Peter (mount-peter)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_SouthEast4County_A22 (gaps filled from NJ_NW_New_Jersey_6_County_Lidar_2017_B17, NY Sandy-Ul-Du-Or 2013, 10 m national elevation model (1/3 arc-second)).

**18 runs (16 named, 3.5 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: no rating: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tubing Carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (mount-peter: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mount-peter
