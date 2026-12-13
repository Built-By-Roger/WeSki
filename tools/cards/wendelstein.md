# Wendelstein (wendelstein)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (5 named, 8.8 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  1a top ski 131 m; Wendelsteinbahn (top) ski 131 m
- info: audit: dead end: 1, flat black: 1, stub: 1
- info: the resort's outline relation/11037528 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (wendelstein: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs wendelstein
