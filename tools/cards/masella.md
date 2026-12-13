# Masella (masella)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**104 runs (79 named, 56.1 km), 20 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: dead end: 1, run missing: 2
- info: the resort's outline relation/19938775 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [1.8848, 42.3186, 1.9198, 42.3534] to [1.8774, 42.312, 1.9314, 42.3579]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 104 of 104 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (masella: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs masella
