# Kolašin 1600 (kolasin-1600)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (17 named, 22.5 km), 2 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  17 bottom ski 141 m
- info: audit: dead end: 1, no rating: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [19.6272, 42.8269, 19.6643, 42.8555] to [19.6205, 42.8178, 19.6731, 42.8594]
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kolasin-1600
