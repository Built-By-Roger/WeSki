# Hundfjället (hundfjallet)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**49 runs (25 named, 27.4 km), 20 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Trollskogen ski 2 m
- info: audit: stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hundfjallet
