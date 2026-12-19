# Damüls (damuls)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**116 runs (35 named, 57.2 km), 16 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  Funsloipe, Parallelslalom, Speed-Strecke (Geschwindigkeitsmessung)
- **LOOK**: reachable from the base: 114 of 116 run pieces  
  not reachable: ['Hohe Wacht', 'unnamed#87']
- info: 7 joins made automatically (look at the longest ones on the map)  
  Halde bottom walk 93 m; None top ski 145 m; Funsloipe bottom ski 100 m; Hohe Wacht top ski 43 m; Funsloipe ski 17 m; Hohe Wacht ski 34 m; unnamed#16 ski 12 m
- info: audit: no rating: 3, stub: 3
- info: the resort's outline relation/19789326 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8515, 47.2778, 9.9035, 47.3157] to [9.8363, 47.2731, 9.912, 47.3203]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hohe Wacht
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs damuls
