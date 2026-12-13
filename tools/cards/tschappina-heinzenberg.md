# Tschappina Heinzenberg (tschappina-heinzenberg)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**15 runs (0 named, 18.2 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  None bottom ski 226 m
- info: audit: dead end: 1
- info: the resort's outline relation/8906622 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.3423, 46.6858, 9.3895, 46.7043] to [9.3356, 46.6811, 9.4236, 46.7089]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 15 of 15 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs tschappina-heinzenberg
