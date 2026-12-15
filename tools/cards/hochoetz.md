# Hochoetz (hochoetz)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**76 runs (18 named, 26.3 km), 13 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Ochsengarten bottom ski 209 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Acherkogelbahn (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 76 of 76 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hochoetz
