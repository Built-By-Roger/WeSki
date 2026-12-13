# Victor Constant (victor-constant)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_SouthEast4County_A22 (gaps filled from NY_FEMAR2_Central_2018_D19, NY Sandy-Ul-Du-Or 2013, 10 m national elevation model (1/3 arc-second)).

**8 runs (7 named, 2.8 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#7 ski 10 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs victor-constant
