# Degersheim (degersheim)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**10 runs (0 named, 5.3 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 4 of 10 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#2', 'unnamed#3', 'unnamed#4', 'unnamed#9']
- info: the resort's outline relation/9268239 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Fuchsacker 2
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (degersheim: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs degersheim
