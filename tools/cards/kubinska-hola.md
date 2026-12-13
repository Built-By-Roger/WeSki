# Kubínská hola (kubinska-hola)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (7 named, 11.7 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run missing: 1
- info: the resort's outline relation/14923362 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (kubinska-hola: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs kubinska-hola
