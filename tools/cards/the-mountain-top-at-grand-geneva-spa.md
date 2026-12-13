# The Mountain Top at Grand Geneva Resort & Spa (the-mountain-top-at-grand-geneva-spa)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS IL_4_County_QL1_LiDAR_2016_B16 (gaps filled from WI SEWRPC 2017, 10 m national elevation model (1/3 arc-second)).

**19 runs (19 named, 3.3 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (the-mountain-top-at-grand-geneva-spa: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs the-mountain-top-at-grand-geneva-spa
