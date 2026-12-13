# Oddsskarð (oddsskar)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (23 named, 11.2 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  14 12 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  17 top walk 150 m
- info: audit: flat black: 1, run climbs: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-13.9062, 65.0618, -13.8681, 65.0712] to [-13.9159, 65.0537, -13.8552, 65.0769]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 25 of 25 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs oddsskar
