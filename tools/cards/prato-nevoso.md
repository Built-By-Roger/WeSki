# Prato Nevoso (prato-nevoso)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**36 runs (21 named, 17.1 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  10 Alpet bottom ski 49 m; 11 Alpet bis bottom ski 49 m; 1 Prel ski 24 m; Pratolandia 1 (bottom) ski 125 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 36 of 36 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs prato-nevoso
