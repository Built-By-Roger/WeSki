# Mavrovo (mavrovo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (19 named, 13.9 km), 14 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  2 19 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  14 top ski 67 m; Surface lift (bottom) ski 111 m
- info: audit: run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): C11 Galicki 1, C12 Galicki 2, C13 Belicki
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mavrovo
