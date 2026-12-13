# Laax (laax)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**172 runs (113 named, 191.8 km), 37 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  Laax 24, Laax 46, Vorab Sattel - Lavandinas
- **LOOK**: 4 runs climb more than 12 m  
  Vorab Pign - Fuorcla 62 m; 40 Crap Masegn - Plaun 13 m; La Siala - Grauberg (Oven) 14 m; 81 Ofen 17 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  77 Vorab Pign walk 25 m; 12 La Siala - Mutta Rodunda ski 126 m; 10 Segnes - Startgels ski 17 m; Rene's long way / langer weg ski 201 m; Talabfahrt Stretg ski 48 m; Rene's long way / langer weg ski 5 m; Rene's long way / langer weg ski 176 m; Kinderland Laax (bottom) ski 140 m
- info: audit: dead end: 1, flat black: 1, no rating: 4, run climbs: 4, run missing: 13, stub: 1
- info: the resort's outline relation/3578610 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.1502, 46.8003, 9.2854, 46.8835] to [9.1421, 46.7853, 9.3005, 46.8889]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Kinderland Falera, Kinderland Laax
- pass: reachable from the base: 172 of 172 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (laax: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs laax
