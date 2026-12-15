# Hassela (hassela)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (19 named, 12.1 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Andrébacken top ski 63 m; Luråsknallen ski 4 m; Transportliften (top) ski 132 m
- info: audit: run missing: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hassela
