# Portillo (portillo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**35 runs (7 named, 17.1 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 34 of 35 run pieces  
  not reachable: ['Super C']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Lake Run bottom walk 240 m; unnamed#25 walk 6 m; Princesa (top) ski 114 m
- info: audit: stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-70.1535, -32.8527, -70.1101, -32.8241] to [-70.1624, -32.8566, -70.1072, -32.8203]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs portillo
