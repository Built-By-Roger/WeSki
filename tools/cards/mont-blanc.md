# Ski Mont Blanc (mont-blanc)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**56 runs (42 named, 21.3 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 45 m
- info: the resort's outline relation/5853609 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-74.5025, 46.0965, -74.4792, 46.1113] to [-74.5093, 46.0907, -74.4682, 46.1161]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 56 of 56 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs mont-blanc
