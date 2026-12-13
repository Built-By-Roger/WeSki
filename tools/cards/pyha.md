# Pyhä (pyha)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**41 runs (16 named, 14.7 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 9 shown runs rated by guess  
  (no name)
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom ski 142 m; None top ski 65 m; None top ski 50 m; unnamed#26 ski 41 m
- info: audit: no rating: 15
- pass: reachable from the base: 41 of 41 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs pyha
