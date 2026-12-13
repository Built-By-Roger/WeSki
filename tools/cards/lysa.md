# Ski Lysá (lysa)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**57 runs (0 named, 10.7 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 91 m; unnamed#36 ski 154 m
- info: audit: flat black: 1, lift missing: 1, no rating: 1
- pass: reachable from the base: 57 of 57 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs lysa
