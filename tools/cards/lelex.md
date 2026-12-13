# Lélex (lelex)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**38 runs (21 named, 22.5 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 37 of 38 run pieces  
  not reachable: ['Campanules']
- info: 2 joins made automatically (look at the longest ones on the map)  
  Anémones bottom ski 41 m; Anémones top ski 41 m
- info: audit: no rating: 1, run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Muiset
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs lelex
