# Ski Šachty (sachty)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (6 named, 4.6 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 7 of 9 run pieces  
  not reachable: ['unnamed#3', 'unnamed#4']
- info: audit: lift missing: 2, run missing: 2
- info: the resort's outline relation/8729477 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Metlák
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (sachty: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs sachty
