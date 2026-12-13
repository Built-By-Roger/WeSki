# Meany Lodge (meany-lodge)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WA_CentralWildfire_D22 (gaps filled from WA_KingCounty_2021_B21, WA_EasternCascades_2019_B19, 10 m national elevation model (1/3 arc-second)).

**27 runs (25 named, 4.4 km), 3 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Railroad Medows
- **LOOK**: 1 runs climb more than 12 m  
  Green Pastures 13 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Pump House ski 103 m; Danny's Woods ski 163 m
- info: audit: no rating: 1, run climbs: 1
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs meany-lodge
