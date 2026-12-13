# Laterns-Gapfohl (laterns-gapfohl)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**31 runs (13 named, 22.6 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Skiroute Lesehang ski 295 m; Skiroute Alpwegkopf Furx ski 145 m
- info: audit: dead end: 2, flat black: 1, run climbs: 2
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.7361, 47.2573, 9.7795, 47.2842] to [9.682, 47.253, 9.7851, 47.2892]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 31 of 31 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs laterns-gapfohl
