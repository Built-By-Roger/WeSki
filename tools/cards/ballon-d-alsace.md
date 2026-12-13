# Ballon d'Alsace (ballon-d-alsace)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**29 runs (11 named, 8.0 km), 10 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Le trou de la chaudière 15 m
- info: audit: no rating: 8, run climbs: 1
- info: the resort's outline relation/9478574 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [6.8396, 47.7953, 6.8653, 47.8151] to [6.8329, 47.7908, 6.872, 47.8228]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Manheimer
- pass: reachable from the base: 29 of 29 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ballon-d-alsace
