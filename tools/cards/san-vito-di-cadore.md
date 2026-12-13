# San Vito di Cadore (san-vito-di-cadore)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (8 named, 9.0 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5562974 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (san-vito-di-cadore: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs san-vito-di-cadore
