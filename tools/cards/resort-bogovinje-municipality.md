# Скијачки центар Попова шапка (resort-bogovinje-municipality)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**19 runs (16 named, 20.1 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Babinovo bottom ski 93 m; Pola Ceripasina top walk 190 m
- info: the resort's outline relation/10374407 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [20.8523, 42.0, 20.8905, 42.0177] to [20.8426, 41.9956, 20.8967, 42.0289]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs resort-bogovinje-municipality
