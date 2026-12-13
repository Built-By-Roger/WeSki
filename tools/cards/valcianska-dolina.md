# Valčianska dolina (valcianska-dolina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (6 named, 5.3 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/14581691 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (valcianska-dolina: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs valcianska-dolina
