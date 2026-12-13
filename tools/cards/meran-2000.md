# Meran 2000 (meran-2000)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**22 runs (10 named, 16.3 km), 10 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Wallpach 13 m
- info: audit: run climbs: 1
- info: the resort's outline relation/9480447 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bergbahn Meran 2000 - Funivia Merano 2000
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs meran-2000
