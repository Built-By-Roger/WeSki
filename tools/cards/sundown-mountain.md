# Sundown Mountain (sundown-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS IA_EasternIA_2019_B19 (gaps filled from WI_8County_2020_A20, 10 m national elevation model (1/3 arc-second)).

**20 runs (20 named, 3.8 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Kids Park ski 3 m; Andrew's ski 16 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sundown-mountain
