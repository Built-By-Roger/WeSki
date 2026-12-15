# Rainbow (rainbow)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (8 named, 8.4 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name), Boulder Run, Race Course, Terrain Park
- **LOOK**: 1 runs climb more than 12 m  
  Powder Valley 31 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Race Course bottom ski 69 m
- info: audit: dead end: 1, no rating: 4, run climbs: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [172.8452, -41.8798, 172.8676, -41.864] to [172.8399, -41.8905, 172.8763, -41.8601]
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs rainbow
