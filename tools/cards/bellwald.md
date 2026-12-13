# Bellwald (bellwald)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**53 runs (6 named, 15.8 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 4 joins made automatically (look at the longest ones on the map)  
  None bottom walk 114 m; None bottom walk 173 m; unnamed#27 ski 165 m; unnamed#27 ski 242 m
- info: the resort's outline relation/15310717 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.1579, 46.4263, 8.1773, 46.4554] to [8.1457, 46.4217, 8.1844, 46.4608]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 53 of 53 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bellwald
