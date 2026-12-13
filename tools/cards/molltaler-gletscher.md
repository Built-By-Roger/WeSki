# Mölltaler Gletscher (molltaler-gletscher)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**52 runs (25 named, 26.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  Variante 35 m; 4 31 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Variante 2 bottom ski 48 m; unnamed#25 ski 117 m
- info: audit: flat black: 1, lift missing: 1, run climbs: 2
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 52 of 52 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs molltaler-gletscher
