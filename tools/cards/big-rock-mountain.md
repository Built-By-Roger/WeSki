# Big Rock Mountain (big-rock-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ME_CrownofMaine_2018_A18 (gaps filled from ME Eastern B1 2017, 10 m national elevation model (1/3 arc-second)).

**35 runs (33 named, 10.6 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs big-rock-mountain
