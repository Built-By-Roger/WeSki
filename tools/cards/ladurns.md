# Ladurns (ladurns)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (8 named, 12.0 km), 3 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 14 of 15 run pieces  
  not reachable: ['unnamed#14']
- **LOOK**: 1 runs climb more than 12 m  
  1 18 m
- info: audit: run climbs: 1
- info: the resort's outline relation/9467978 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Holzstube
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ladurns
