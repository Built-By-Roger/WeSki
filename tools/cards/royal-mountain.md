# Royal Mountain (royal-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_FEMAR2_Central_2018_D19 (gaps filled from NY FEMA R2 Northeast 2017, 10 m national elevation model (1/3 arc-second)).

**21 runs (21 named, 6.7 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Slope ski 5 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs royal-mountain
