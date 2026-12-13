# Näsfjället (nasfjallet)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (12 named, 8.2 km), 1 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Nyckelpigan top ski 72 m; Läppen ski 70 m; unnamed#7 ski 70 m
- info: audit: dead end: 1
- info: the resort's outline way/1133596619 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nasfjallet
