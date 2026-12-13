# Saas Grund (saas-grund)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**45 runs (13 named, 21.2 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Heimfahrtpiste Saas-Balen bottom ski 41 m; Heimfahrtpiste Saas-Balen bottom walk 171 m
- info: audit: no rating: 6, run missing: 1, stub: 2
- info: the resort's outline relation/9144020 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.9323, 46.1254, 7.9949, 46.1468] to [7.9204, 46.1209, 8.0057, 46.1542]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 45 of 45 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs saas-grund
