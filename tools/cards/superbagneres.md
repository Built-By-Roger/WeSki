# Superbagnères (superbagneres)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**67 runs (37 named, 30.9 km), 14 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Estives depuis plateau top walk 63 m
- info: audit: no rating: 2, steep green: 1, stub: 3
- info: the resort's outline relation/2924626 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [0.5383, 42.7587, 0.5946, 42.7906] to [0.5314, 42.7509, 0.6007, 42.7951]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Crémaillère Express (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 67 of 67 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs superbagneres
