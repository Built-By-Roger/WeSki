# Camden Snow Bowl (camden-snow-bowl)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ME_MidCoast_2021_B21 (gaps filled from ME SouthernArea 2012, 10 m national elevation model (1/3 arc-second)).

**41 runs (25 named, 11.7 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 40 of 41 run pieces  
  not reachable: ['unnamed#37']
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs camden-snow-bowl
