# Hahnenkamm (hahnenkamm)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**13 runs (3 named, 8.3 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: run climbs: 1
- info: the resort's outline relation/3603417 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.6382, 47.4722, 10.6827, 47.4799] to [10.6308, 47.4646, 10.6893, 47.4869]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hahnenkamm
