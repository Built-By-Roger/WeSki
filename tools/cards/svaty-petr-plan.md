# Svatý Petr - Pláň (svaty-petr-plan)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (5 named, 5.2 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 0 of 11 run pieces  
  not reachable: ['Hromovka II.', 'Svatý Petr - FIS World Cup', 'Svatý Petr - Malý hank', 'Svatý Petr - Stoh', 'Turistická', 'unnamed#1', 'unnamed#2', 'unnamed#3', 'unnamed#7']
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#1 ski 385 m; Svatý Petr - Malý hank ski 58 m
- info: audit: dead end: 1, no rating: 2, run climbs: 1
- info: the resort's outline relation/13943326 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hromovka, Snowtubingová dráha, Svatý Petr – černá
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs svaty-petr-plan
