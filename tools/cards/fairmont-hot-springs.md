# Fairmont Hot Springs (fairmont-hot-springs)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**22 runs (13 named, 11.6 km), 3 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: dead end: 1
- info: the resort's outline relation/4080466 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-115.8315, 50.3329, -115.8103, 50.3439] to [-115.8509, 50.3232, -115.8032, 50.3489]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 22 of 22 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs fairmont-hot-springs
