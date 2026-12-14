# Ždiar - Deny (zdiar-deny)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**8 runs (5 named, 2.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Deny 4
- info: 2 joins made automatically (look at the longest ones on the map)  
  Magic carpet (top) ski 144 m; Magic carpet (bottom) ski 140 m
- info: audit: no rating: 1, run missing: 2
- info: the resort's outline relation/14599896 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 6 seats Franková, Tatrapoma
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs zdiar-deny
