# Koktokay Ski Resort, 可可托海滑雪场 (koktokay)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**33 runs (28 named, 66.0 km), 9 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 30 of 33 run pieces  
  not reachable: ['中狼-预估、高危', '究极狼（高危、预估）', '终极狼（高危、预估）']
- **LOOK**: 2 runs climb more than 12 m  
  大狼山脊-严禁左转 163 m; 小狼王山脊 12 m
- info: audit: dead end: 2, flat black: 1, no rating: 1, run climbs: 2
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs koktokay
