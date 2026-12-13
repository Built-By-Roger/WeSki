# Dalirnir tveir (dalirnir-tveir)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (1 named, 10.5 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/4772592 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (dalirnir-tveir: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs dalirnir-tveir
