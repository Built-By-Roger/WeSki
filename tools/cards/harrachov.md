# Harrachov (harrachov)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**13 runs (1 named, 5.7 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 12 of 13 run pieces  
  not reachable: ['Červená II']
- info: 2 joins made automatically (look at the longest ones on the map)  
  Červená II ski 94 m; Surface lift (bottom) ski 116 m
- info: the resort's outline relation/17570864 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Doplík, Surface lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs harrachov
