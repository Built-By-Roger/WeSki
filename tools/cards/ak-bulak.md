# Ақ Бұлақ, Ak-Bulak, Ак Булак (ak-bulak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (8 named, 8.4 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), 12
- info: 2 joins made automatically (look at the longest ones on the map)  
  10 walk 10 m; 8 ski 8 m
- info: audit: no rating: 2
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ak-bulak
