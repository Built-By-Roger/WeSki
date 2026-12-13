# Skiareál Kunčice (skiareal-kuncice)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (2 named, 3.8 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/15539611 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 9 of 9 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (skiareal-kuncice: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs skiareal-kuncice
