# Peyragudes (peyragudes)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**86 runs (52 named, 42.9 km), 23 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Courbes de Serre Doumenge ski 23 m
- info: audit: dead end: 1, steep green: 1, stub: 1
- info: the resort's outline relation/2881648 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [0.4075, 42.7602, 0.4815, 42.802] to [0.4014, 42.7529, 0.4938, 42.8065]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 86 of 86 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs peyragudes
