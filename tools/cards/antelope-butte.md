# Antelope Butte (antelope-butte)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WY_North_Converse_2020_D20 (gaps filled from WY_Sheridan_2020_D20, 10 m national elevation model (1/3 arc-second)).

**47 runs (40 named, 19.1 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Ashley's Alley
- info: 5 joins made automatically (look at the longest ones on the map)  
  E4 top ski 43 m; E3 top ski 42 m; E2 top ski 50 m; E3 walk 176 m; E2 ski 58 m
- info: audit: flat black: 1, no rating: 1
- pass: reachable from the base: 47 of 47 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs antelope-butte
