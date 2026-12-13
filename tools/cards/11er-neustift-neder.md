# 11er Neustift/Neder (11er-neustift-neder)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (7 named, 11.6 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/4561701 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.302, 47.091, 11.3303, 47.1146] to [11.2954, 47.0865, 11.3478, 47.1262]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs 11er-neustift-neder
