# Hillberg (hillberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS 10 m national elevation model (1/3 arc-second).

**18 runs (17 named, 4.8 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (hillberg: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs hillberg
