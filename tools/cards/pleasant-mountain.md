# Pleasant Mountain (pleasant-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ME_SouthCentral_B22 (gaps filled from ME_WesternMtns_B24, ME_Western_ME_LiDAR_2016_B16, ME NRCS-Lot4 2013, 10 m national elevation model (1/3 arc-second)).

**45 runs (44 named, 15.9 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pleasant-mountain
