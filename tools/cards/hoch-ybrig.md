# Hoch-Ybrig (hoch-ybrig)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**52 runs (17 named, 29.6 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Skisafari Laucherenstöckli-Ibergeregg bottom ski 43 m
- info: audit: dead end: 1
- info: the resort's outline relation/8033576 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.7639, 46.9939, 8.8128, 47.0365] to [8.719, 46.9835, 8.8193, 47.0412]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 52 of 52 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hoch-ybrig
