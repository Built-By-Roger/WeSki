# Carezza (carezza)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**63 runs (27 named, 26.9 km), 15 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#61 ski 23 m
- info: audit: no rating: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tiers am Rosengarten - Frommeralm (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 63 of 63 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs carezza
