# Chestnut Mountain (chestnut-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS IA_EasternIA_2019_B19 (gaps filled from IL_8County_PlusChampaign_2019_B19, IL JoDaviessCo 2008, 10 m national elevation model (1/3 arc-second)).

**21 runs (20 named, 5.3 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Park Place Tow (bottom) ski 120 m
- info: audit: no rating: 2
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs chestnut-mountain
