# Mottarone (mottarone)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**29 runs (22 named, 10.8 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- info: audit: dead end: 2, lift missing: 2, no rating: 2
- info: the resort's outline relation/6908400 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.4423, 45.8774, 8.4609, 45.8907] to [8.4299, 45.8718, 8.4681, 45.9002]
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mottarone
