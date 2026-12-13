# Skigebiet Garmisch-Classic (garmisch-classic)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**86 runs (19 named, 37.0 km), 18 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Osterfelder-Abfahrt 18 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Längenfelder Abfahrt I bottom ski 45 m; Längenfelder Abfahrt I top ski 45 m
- info: audit: run climbs: 2, run uphill: 1
- info: the resort's outline relation/18842423 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hausberg
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 86 of 86 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs garmisch-classic
