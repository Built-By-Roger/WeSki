# 松花湖滑雪场, Songhua Lake (songhua-lake)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**50 runs (49 named, 36.0 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  A-G连接道, A3-G3, A9-2
- info: 6 joins made automatically (look at the longest ones on the map)  
  E2 top ski 112 m; F2-F1 bottom ski 118 m; A-F connect bottom walk 117 m; H3 ski 139 m; M5 (bottom) ski 122 m; M4 (bottom) ski 149 m
- info: audit: no rating: 4
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (songhua-lake: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs songhua-lake
