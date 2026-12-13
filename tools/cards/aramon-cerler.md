# Aramón Cerler (aramon-cerler)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**128 runs (70 named, 64.2 km), 21 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 6 shown runs rated by guess  
  (no name), BoarderCross, Bosque Encantado, Cronoslalom, Funny Track
- info: 3 joins made automatically (look at the longest ones on the map)  
  Nou Fonts bottom ski 44 m; Nou Fonts top ski 44 m; Debutante Ampriu ski 6 m
- info: audit: no rating: 12
- info: the resort's outline relation/2927134 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet, Telecabina Benasque - Cerler, Telesilla Ampriu
- pass: reachable from the base: 128 of 128 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs aramon-cerler
