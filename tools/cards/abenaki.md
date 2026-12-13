# Abenaki (abenaki)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH_Coastal_2019_B19 (gaps filled from NH CT River North L6 p3 2015, NH CT RiverNorthL6 2015, NH CT RiverNorthL6 P2 2015, 10 m national elevation model (1/3 arc-second)).

**7 runs (6 named, 1.5 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Kiddie Hill ski 17 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 7 of 7 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs abenaki
