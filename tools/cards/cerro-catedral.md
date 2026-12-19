# Cerro Catedral (cerro-catedral)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**103 runs (53 named, 62.3 km), 33 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 6 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 102 of 103 run pieces  
  not reachable: ['La laguna']
- **LOOK**: 1 runs climb more than 12 m  
  1200 14 m
- info: audit: no rating: 14, run climbs: 4
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-71.4904, -41.181, -71.4389, -41.1523] to [-71.4962, -41.1918, -71.4331, -41.148]
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs cerro-catedral
