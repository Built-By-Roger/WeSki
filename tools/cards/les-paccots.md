# Les Paccots (les-paccots)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**21 runs (7 named, 9.3 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 3 joins made automatically (look at the longest ones on the map)  
  La Cierne intermédiaire bottom ski 113 m; Corbetta bottom ski 167 m; unnamed#19 walk 81 m
- info: the resort's outline relation/9364494 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 21 of 21 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs les-paccots
