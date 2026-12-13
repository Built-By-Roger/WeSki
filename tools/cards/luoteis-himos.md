# Luoteis-Himos (luoteis-himos)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (4 named, 7.1 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 15 of 16 run pieces  
  not reachable: ['Luoteisväylä']
- info: audit: dead end: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hissi 20 Peikkometro
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs luoteis-himos
