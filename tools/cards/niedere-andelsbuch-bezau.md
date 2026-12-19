# Skigebiet Niedere (Andelsbuch-Bezau) (niedere-andelsbuch-bezau)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (4 named, 6.1 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#10 ski 47 m
- info: audit: dead end: 1
- info: the resort's outline relation/7035169 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Seilbahn Bezau (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (niedere-andelsbuch-bezau: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs niedere-andelsbuch-bezau
