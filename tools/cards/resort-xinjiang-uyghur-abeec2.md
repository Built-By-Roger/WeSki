# 将军山滑雪场 (resort-xinjiang-uyghur-abeec2)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**27 runs (21 named, 26.3 km), 15 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 10 shown runs rated by guess  
  (no name), 众妙大道, 克兰谷, 尚武道, 心流PARK, 至妙谷, 金光U南, 鹿鸣谷
- info: 2 joins made automatically (look at the longest ones on the map)  
  3号道 bottom ski 115 m; Magic carpet (bottom) ski 115 m
- info: audit: no rating: 10, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: reachable from the base: 27 of 27 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-xinjiang-uyghur-abeec2
