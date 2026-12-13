# Schneiderkopflifte (schneiderkopflifte)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (0 named, 1.9 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 7 of 10 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#2']
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#3 ski 124 m
- info: the resort's outline relation/14263757 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs schneiderkopflifte
