# Phoenix Mountain (phoenix-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**17 runs (16 named, 7.8 km), 2 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/5552850 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-118.5912, 49.1012, -118.5801, 49.1118] to [-118.6031, 49.0951, -118.5704, 49.1162]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs phoenix-mountain
