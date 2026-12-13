# Ōhau Snow Fields (ohau-snow-fields)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (17 named, 9.3 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Lower Sutton 17 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Ridge Run 1 top ski 127 m; Ridge Run 2 top walk 125 m; Ridge Run 2 walk 170 m
- info: audit: run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ohau-snow-fields
