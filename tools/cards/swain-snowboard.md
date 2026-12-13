# Swain Ski & Snowboard (swain-snowboard)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NY_3County_2019_A19 (gaps filled from NY Southwest 2 Co 2016, NY Southwest B2 2017, 10 m national elevation model (1/3 arc-second)).

**35 runs (35 named, 12.3 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Allegany Glades ski 123 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-77.8604, 42.4674, -77.8495, 42.4793] to [-77.8742, 42.4619, -77.838, 42.4839]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 35 of 35 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs swain-snowboard
