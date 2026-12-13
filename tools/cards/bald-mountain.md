# Bald Mountain (bald-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID_NorthCentral_D22 (gaps filled from ID NezPerce QL1 2016, ID NezPerce QL2 2016, 10 m national elevation model (1/3 arc-second)).

**22 runs (19 named, 6.5 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 1
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bald-mountain
