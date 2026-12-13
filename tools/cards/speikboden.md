# Speikboden (speikboden)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**32 runs (15 named, 20.9 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 27 of 32 run pieces  
  not reachable: ['1a', '1b', '9', '9a', 'unnamed#2']
- info: 3 joins made automatically (look at the longest ones on the map)  
  9 top ski 70 m; 9 bottom ski 213 m; 9a top walk 130 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Alpinwellt Family Skilift Weißenbach, Snow Tubing Area
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs speikboden
