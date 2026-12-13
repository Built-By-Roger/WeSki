# Kelly Canyon (kelly-canyon)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID_SouthernID_2018_D19 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**60 runs (49 named, 26.3 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Boundary top ski 162 m; Crystal Cruise bottom ski 162 m; Peel Off top ski 39 m; None bottom ski 55 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kelly-canyon
