# Campgaw Mountain (campgaw-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NJ_NE6County_B23 (gaps filled from NY_SouthEast4County_A22, NJ_NW_New_Jersey_6_County_Lidar_2017_B17, NJ SdL5 2014, 10 m national elevation model (1/3 arc-second)).

**13 runs (11 named, 2.8 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs campgaw-mountain
