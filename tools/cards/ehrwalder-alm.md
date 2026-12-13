# Ehrwalder Alm (ehrwalder-alm)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**26 runs (24 named, 17.6 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  10-Abzweiger unter Gaistallift, 3 - Klämmli (zum Issental), Ziehweg von 11/13 auf 10
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#6 ski 9 m; 3 - Klämmli (zum Issental) ski 22 m
- info: audit: no rating: 3
- info: the resort's outline relation/9068574 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.9344, 47.3728, 10.9919, 47.393] to [10.9277, 47.3683, 11.0038, 47.3983]
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ehrwalder-alm
