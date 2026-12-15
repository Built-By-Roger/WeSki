# La Molina (la-molina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**71 runs (53 named, 43.9 km), 17 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Solell ski 13 m
- info: audit: dead end: 1, run missing: 1
- info: the resort's outline relation/19938694 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): CT Comabella, TQ Set Fonts
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 71 of 71 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs la-molina
