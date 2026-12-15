# Crabbe Mountain (crabbe-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**54 runs (33 named, 17.8 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: overlap: 1
- info: the resort's outline relation/4075272 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-67.1124, 46.116, -67.0975, 46.1312] to [-67.1264, 46.1115, -67.0889, 46.1358]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 54 of 54 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs crabbe-mountain
