# Belle Neige (belle-neige)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**24 runs (19 named, 7.1 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Hibou bottom ski 53 m; Cocotte bottom ski 47 m
- info: audit: no rating: 1
- info: the resort's outline relation/5369047 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (belle-neige: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs belle-neige
