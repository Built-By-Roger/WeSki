# 长白山华美胜地滑雪场 (resort-jilin-b067ca)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (9 named, 4.7 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  C5, C6
- info: audit: no rating: 2
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-jilin-b067ca
