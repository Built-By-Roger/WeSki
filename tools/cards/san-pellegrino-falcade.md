# Ski Area San Pellegrino - Falcade (san-pellegrino-falcade)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**79 runs (40 named, 52.8 km), 18 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Funivia ENEL Lago Cavia
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 79 of 79 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs san-pellegrino-falcade
