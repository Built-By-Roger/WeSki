# Bílá, Bila (bila-bila)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (7 named, 4.8 km), 4 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Jižní I.
- **LOOK**: reachable from the base: 3 of 11 run pieces  
  not reachable: ['Modrá', 'Tréninková', 'Zelená', 'unnamed#0', 'unnamed#1', 'unnamed#8', 'unnamed#9', 'Červená FIS']
- info: audit: no rating: 2
- info: the resort's outline relation/4140603 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Miki, Zalomený
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bila-bila
