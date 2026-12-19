# Folgarida-Marilleva (folgarida-marilleva)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**94 runs (40 named, 41.1 km), 26 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Snowpark Marilleva Val Panciana
- info: 3 joins made automatically (look at the longest ones on the map)  
  Azzurra bottom ski 51 m; Azzurra top ski 51 m; unnamed#16 ski 49 m
- info: audit: no rating: 2, run climbs: 1, run missing: 1, stub: 1
- pass: reachable from the base: 94 of 94 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs folgarida-marilleva
