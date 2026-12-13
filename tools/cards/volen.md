# Волен (Volen) (volen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (16 named, 5.0 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 5 shown runs rated by guess  
  (no name), 2а, Трасса тюбинга
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 38 m
- info: audit: no rating: 8
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs volen
