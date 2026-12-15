# Ski centrum Kozinec (centrum-kozinec)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**15 runs (0 named, 5.0 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/15877515 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [19.1786, 49.2877, 19.1921, 49.2996] to [19.1717, 49.2832, 19.2062, 49.3041]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (centrum-kozinec: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs centrum-kozinec
