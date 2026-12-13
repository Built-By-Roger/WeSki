# Mörlialp (morlialp)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**6 runs (6 named, 5.1 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 5 of 6 run pieces  
  not reachable: ['Egg']
- **LOOK**: 1 runs climb more than 12 m  
  Niederen 13 m
- info: audit: lift missing: 1, run climbs: 1
- info: the resort's outline relation/9206150 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs morlialp
