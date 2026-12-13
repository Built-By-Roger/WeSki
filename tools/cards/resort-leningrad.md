# Золотая Долина (resort-leningrad)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**18 runs (7 named, 5.3 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Surface lift (top) ski 132 m
- info: audit: no rating: 3
- pass: reachable from the base: 18 of 18 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-leningrad
