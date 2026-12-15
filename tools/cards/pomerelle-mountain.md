# Pomerelle Mountain (pomerelle-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID_SouthernID_2018_D19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**46 runs (33 named, 20.7 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 46 of 46 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (pomerelle-mountain: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pomerelle-mountain
