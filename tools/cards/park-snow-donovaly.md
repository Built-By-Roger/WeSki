# Park snow Donovaly (park-snow-donovaly)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**19 runs (17 named, 9.0 km), 22 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  14, 7
- info: audit: no rating: 2
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs park-snow-donovaly
