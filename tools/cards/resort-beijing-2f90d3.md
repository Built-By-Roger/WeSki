# 温泉冰雪体育公园 (resort-beijing-2f90d3)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (8 named, 2.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  B1
- info: 3 joins made automatically (look at the longest ones on the map)  
  B2 ski 24 m; B1 ski 6 m; B3 ski 7 m
- info: audit: no rating: 1
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-beijing-2f90d3
