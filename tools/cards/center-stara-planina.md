# Ski Center Stara planina (center-stara-planina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (7 named, 12.2 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Sunčana dolina ski 51 m
- info: the resort's outline relation/10374103 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (center-stara-planina: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs center-stara-planina
