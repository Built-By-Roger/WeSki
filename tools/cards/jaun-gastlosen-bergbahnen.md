# Jaun-Gastlosen Bergbahnen (jaun-gastlosen-bergbahnen)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**29 runs (14 named, 12.9 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/4772764 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.2786, 46.5927, 7.2982, 46.6121] to [7.2676, 46.588, 7.3057, 46.6168]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (jaun-gastlosen-bergbahnen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs jaun-gastlosen-bergbahnen
