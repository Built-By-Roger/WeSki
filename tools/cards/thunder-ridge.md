# Thunder Ridge (thunder-ridge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_SouthEast4County_A22 (gaps filled from NY_FEMAR2_Central_2018_D19, CT_Statewide_C16, NY Sandy-Ul-Du-Or 2013, CT Sandy 2014, 10 m national elevation model (1/3 arc-second)).

**16 runs (16 named, 4.6 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (thunder-ridge: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs thunder-ridge
