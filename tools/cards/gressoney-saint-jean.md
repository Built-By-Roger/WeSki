# Gressoney-Saint-Jean (gressoney-saint-jean)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**27 runs (11 named, 8.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 25 of 27 run pieces  
  not reachable: ['Baby Weissmatten']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 42 m
- info: audit: run missing: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gressoney-saint-jean
