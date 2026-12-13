# Semenic (semenic)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**19 runs (7 named, 10.0 km), 4 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 18 of 19 run pieces  
  not reachable: ['Idioților']
- **LOOK**: 1 runs climb more than 12 m  
  Franzdorf 13 m
- info: audit: dead end: 1, run climbs: 1, run missing: 2, stub: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Idioților
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs semenic
