# Mt. Baldy Family (mt-baldy-family)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**48 runs (41 named, 34.3 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  Snags, The Chutes
- info: 4 joins made automatically (look at the longest ones on the map)  
  Shaft top ski 58 m; Elevator top ski 45 m; Elevator bottom ski 54 m; NK'MIP ski 111 m
- info: audit: dead end: 1, lift missing: 1, no rating: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-119.2528, 49.1503, -119.2219, 49.1652] to [-119.2715, 49.1426, -119.214, 49.1748]
- pass: reachable from the base: 48 of 48 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mt-baldy-family
