# Mt. Holly Ski & Snowboard (mt-holly-snowboard)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS MI 31Co Oakland 2016 (gaps filled from MI GenesseeCo 2015, MI 16Co Lapeer 2015, 10 m national elevation model (1/3 arc-second)).

**15 runs (14 named, 4.5 km), 15 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (mt-holly-snowboard: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mt-holly-snowboard
