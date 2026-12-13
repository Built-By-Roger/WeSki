# Venet (venet)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (6 named, 15.3 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 14 of 17 run pieces  
  not reachable: ['Panoramaabfahrt', 'unnamed#2', 'unnamed#4']
- info: audit: dead end: 1, lift missing: 1
- info: the resort's outline relation/4040646 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.5818, 47.1429, 10.6318, 47.1669] to [10.5752, 47.1221, 10.6431, 47.1715]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Riefenlift, Venetbahn
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (venet: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs venet
