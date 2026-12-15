# Madrisa (madrisa)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**26 runs (14 named, 27.4 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  10 bottom ski 128 m; Madrisabahn (bottom) ski 128 m
- info: the resort's outline relation/9326271 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8542, 46.8818, 9.8928, 46.9327] to [9.8456, 46.877, 9.9097, 46.9376]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (madrisa: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs madrisa
