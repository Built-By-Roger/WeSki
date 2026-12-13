# Skigebiet Damüls-Mellau (damuls-mellau)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**152 runs (58 named, 75.8 km), 25 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  Funsloipe, Parallelslalom, Speed-Strecke (Geschwindigkeitsmessung)
- **LOOK**: 1 runs climb more than 12 m  
  Giebler Eck 16 m
- info: 11 joins made automatically (look at the longest ones on the map)  
  Uga bottom ski 127 m; Halde bottom walk 93 m; Skiweg top walk 139 m; None top walk 211 m; None bottom ski 128 m; None top ski 133 m; None bottom walk 127 m; Funsloipe bottom ski 100 m; Talabfahrt Zufahrt bottom ski 111 m; Funsloipe ski 17 m; unnamed#35 ski 12 m
- info: audit: flat black: 1, no rating: 4, run climbs: 1, run missing: 1, stub: 4
- info: the resort's outline relation/19792988 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8515, 47.2778, 9.9035, 47.3501] to [9.8363, 47.2731, 9.912, 47.3546]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Übungslift Sunnegg
- pass: reachable from the base: 152 of 152 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs damuls-mellau
