# Kasprowy Wierch (kasprowy-wierch)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**21 runs (1 named, 9.9 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 20 of 21 run pieces  
  not reachable: ['unnamed#0']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Nartostrada Goryczkowa ski 270 m
- info: audit: stub: 1
- info: the resort's outline relation/21522812 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kasprowy-wierch
