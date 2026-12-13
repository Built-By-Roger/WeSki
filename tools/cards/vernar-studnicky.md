# Vernár - Studničky (vernar-studnicky)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**8 runs (0 named, 1.7 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/17374338 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 8 of 8 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (vernar-studnicky: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs vernar-studnicky
