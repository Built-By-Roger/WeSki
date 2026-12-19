# El Colorado (el-colorado)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**83 runs (65 named, 55.8 km), 14 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 12 joins made automatically (look at the longest ones on the map)  
  None bottom ski 166 m; 85 bottom ski 53 m; 86 bottom walk 108 m; 63 top ski 39 m; 58 top walk 145 m; 61 top ski 115 m; 62 top ski 39 m; 70 top walk 226 m; 63 ski 280 m; 53 ski 67 m; unnamed#67 ski 83 m; Cururo (bottom) ski 134 m
- info: audit: dead end: 2, run climbs: 3, run missing: 9, steep green: 2
- info: the resort's outline relation/6559485 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Los Zorros 1, Los Zorros 2, Yaretas
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 83 of 83 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (el-colorado: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs el-colorado
