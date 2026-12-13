# 鳌山滑雪场 (resort-shaanxi)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (12 named, 18.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 8 shown runs rated by guess  
  (no name), B13飞天
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 39 m; None bottom ski 49 m; unnamed#2 walk 25 m
- info: audit: no rating: 9, run climbs: 1
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (resort-shaanxi: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs resort-shaanxi
