# 云佛山滑雪场 (resort-beijing-e488aa)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**6 runs (0 named, 1.7 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 66 m
- info: audit: no rating: 1
- pass: reachable from the base: 6 of 6 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-beijing-e488aa
