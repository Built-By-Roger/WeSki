# Lost Valley (lost-valley)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ME_SouthCoastal_2020_A20 (gaps filled from ME_WesternMtns_B24, ME_Western_ME_LiDAR_2016_B16, 10 m national elevation model (1/3 arc-second)).

**24 runs (22 named, 5.6 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: no rating: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs lost-valley
