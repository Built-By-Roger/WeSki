# Coffee Mill (coffee-mill)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WI_2County_B23 (gaps filled from MN_SE_Driftless_2021_B21, WI_Statewide_2019_A19, WI Buffalo 2016, 10 m national elevation model (1/3 arc-second)).

**14 runs (14 named, 4.6 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (coffee-mill: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs coffee-mill
