# Black Mountain (black-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NH_Umbagog_LiDAR_2016_D16 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**67 runs (65 named, 17.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  Champagne Problems top walk 81 m; Blackout top ski 77 m; Backout top ski 63 m; Champagne Problems walk 216 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 67 of 67 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs black-mountain
