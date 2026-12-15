# GrandValira (grandvalira)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**256 runs (137 named, 159.9 km), 73 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 119 m; Acces PDP top ski 73 m; unnamed#198 ski 10 m
- info: audit: lift missing: 2, no rating: 1, overlap: 1, run climbs: 2, run missing: 1
- info: the resort's outline relation/3445954 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): TC Funicamp 2 (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): TC Funicamp 1 (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 256 of 256 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs grandvalira
