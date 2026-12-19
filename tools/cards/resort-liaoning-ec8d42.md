# 龙岗山滑雪场（即将开业） (resort-liaoning-ec8d42)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**24 runs (24 named, 28.1 km), 4 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 24 shown runs rated by guess  
  A1, A2, A3, A4, A5, A6, A7, A8, B-A connect, B1, B2, C1, C2, C3, C4, G-A connect, G1, G1 connect, G2, G3, G4, G5, G6, G7
- **LOOK**: 1 runs climb more than 12 m  
  A8 13 m
- info: audit: no rating: 24, run climbs: 1
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-liaoning-ec8d42
