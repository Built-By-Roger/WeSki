# Valle Nevado (valle-nevado)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**54 runs (27 named, 35.0 km), 17 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 runs climb more than 12 m  
  Sol 2 21 m; Trote 19 m
- info: 18 joins made automatically (look at the longest ones on the map)  
  Cuando top ski 49 m; None bottom ski 49 m; None top ski 71 m; Sol top ski 61 m; Pirca bottom ski 188 m; Cascada bottom ski 222 m; Sol 1 top ski 99 m; Sol 1 bottom ski 89 m; None bottom ski 99 m; None top ski 94 m; None bottom ski 123 m; Camino del Inca top ski 55 m; Adrenalina bottom ski 186 m; 54 top walk 155 m; 54 bottom ski 89 m; unnamed#24 ski 394 m; Sol 2 ski 100 m; Sol 1 ski 145 m
- info: audit: run climbs: 3, run missing: 9
- info: the resort's outline relation/3917252 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-70.2622, -33.3586, -70.2286, -33.3164] to [-70.2676, -33.3654, -70.2231, -33.305]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Ancla, Ballicas, Embalse, Tres Puntas, Valle del Inca
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 54 of 54 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (valle-nevado: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs valle-nevado
