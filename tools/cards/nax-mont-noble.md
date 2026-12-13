# Nax - Mont Noble (nax-mont-noble)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**26 runs (8 named, 19.4 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/9195449 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.4584, 46.197, 7.4947, 46.228] to [7.4389, 46.1925, 7.505, 46.2326]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nax-mont-noble
