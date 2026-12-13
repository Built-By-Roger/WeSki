# Hochwang (hochwang)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**30 runs (11 named, 17.5 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Plongga bottom walk 126 m
- info: audit: run missing: 3, stub: 2
- info: the resort's outline relation/9052109 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.6454, 46.8377, 9.6573, 46.8659] to [9.6328, 46.8331, 9.6757, 46.8704]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 30 of 30 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hochwang
