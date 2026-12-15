# 용평리조트, Yongpyong (yongpyong)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**37 runs (22 named, 23.7 km), 12 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Green ski 2 m
- info: audit: no rating: 5
- pass: reachable from the base: 37 of 37 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs yongpyong
