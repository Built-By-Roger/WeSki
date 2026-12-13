# Forni di Sopra (forni-di-sopra)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**60 runs (14 named, 13.2 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Plan Dai Pos
- info: 2 joins made automatically (look at the longest ones on the map)  
  Tappeto Fantasy Snow Park (top) ski 118 m; Tappeto Fantasy Snow Park (bottom) ski 132 m
- info: audit: no rating: 1, stub: 3
- info: the resort's outline relation/9458645 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 60 of 60 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (forni-di-sopra: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs forni-di-sopra
