# Pine Creek (pine-creek)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS WY_Southwest_2020_D20 (gaps filled from 10 m national elevation model (1/3 arc-second)).

**34 runs (28 named, 17.9 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 5 shown runs rated by guess  
  (no name), Chubby's Trail, Jenny's Trail
- info: audit: no rating: 5
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-110.8325, 42.0917, -110.8148, 42.1059] to [-110.8397, 42.0809, -110.8067, 42.1108]
- pass: reachable from the base: 34 of 34 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pine-creek
