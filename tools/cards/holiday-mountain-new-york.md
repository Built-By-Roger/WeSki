# Holiday Mountain (holiday-mountain-new-york)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_FEMAR2_Central_2018_D19 (gaps filled from NY_SouthEast4County_A22, NY Sandy-Ul-Du-Or 2013, 10 m national elevation model (1/3 arc-second)).

**21 runs (21 named, 6.8 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs holiday-mountain-new-york
