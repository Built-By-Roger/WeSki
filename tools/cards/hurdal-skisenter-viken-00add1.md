# Hurdal Skisenter (hurdal-skisenter-viken-00add1)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**12 runs (0 named, 4.8 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: audit: no rating: 2
- info: the resort's outline relation/3585655 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Sesamtrekker
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (hurdal-skisenter-viken-00add1: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs hurdal-skisenter-viken-00add1
