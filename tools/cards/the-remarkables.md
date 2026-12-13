# The Remarkables (the-remarkables)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**39 runs (36 named, 21.6 km), 7 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Mid Station Bowl
- **LOOK**: 2 runs climb more than 12 m  
  Sunrise Face 14 m; Boulder Basin 18 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Gallipoli Chutes top walk 218 m; Elevator walk 69 m; Emerald Buttress ski 306 m
- info: audit: dead end: 2, no rating: 2, run climbs: 2
- pass: reachable from the base: 39 of 39 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs the-remarkables
