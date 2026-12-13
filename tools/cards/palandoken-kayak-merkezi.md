# Palandöken Kayak Merkezi (palandoken-kayak-merkezi)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**32 runs (16 named, 29.5 km), 14 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 24 of 32 run pieces  
  not reachable: ['Kapı kaya', 'Kuzey', 'Speed Slope', 'Viran şehir', 'unnamed#1', 'unnamed#26', 'unnamed#27', 'unnamed#29']
- **LOOK**: 1 runs climb more than 12 m  
  Yusufun dere 17 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  Kapı kaya bottom ski 49 m; unnamed#26 ski 27 m; Vadi ski 10 m; unnamed#15 ski 26 m; Polat 2 (bottom) ski 114 m
- info: audit: run climbs: 1
- info: the resort's outline relation/3913778 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift, Polat 2, Surface lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (palandoken-kayak-merkezi: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs palandoken-kayak-merkezi
