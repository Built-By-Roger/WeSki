# 国家高山滑雪中心, Nationales Ski-Alpin-Zentrum Xiaohaituo, National Alpine Skiing Centre, centro nazionale di sci alpino Xiaohaituo, Национальный горнолыжный центр (nationales-alpin-zentrum-xiaohaituo-nati)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (12 named, 25.8 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  Haituo 16 m; 连接道 26 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Ski Out (Lower) bottom walk 137 m
- info: audit: no rating: 2, run climbs: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nationales-alpin-zentrum-xiaohaituo-nati
