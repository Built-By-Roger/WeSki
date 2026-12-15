# Minschuns (minschuns)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**29 runs (12 named, 15.7 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  Vallatscha ski 4 m; Marmels ski 9 m; Tschierv walk 78 m
- info: audit: stub: 2
- info: the resort's outline relation/8997512 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.31, 46.6348, 10.3424, 46.6624] to [10.2982, 46.6198, 10.3492, 46.6669]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs minschuns
