# Архыз, Arhyz (arhyz)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**24 runs (20 named, 28.1 km), 11 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Offpiste bottom walk 121 m; Сириус ski 151 m
- info: audit: stub: 1
- info: the resort's outline relation/6930841 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Аполлон, Орбита, Северное сияние, Союз
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs arhyz
