# Bjorli Skisenter (bjorli-skisenter)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**13 runs (10 named, 13.9 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  10 ski 249 m
- info: the resort's outline relation/7909071 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.1982, 62.26, 8.2329, 62.2906] to [8.1968, 62.2576, 8.2488, 62.2951]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 13 of 13 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bjorli-skisenter
