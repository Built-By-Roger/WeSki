# Ala di Stura (ala-di-stura)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (0 named, 5.3 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 10 of 11 run pieces  
  not reachable: ['unnamed#2']
- info: 8 joins made automatically (look at the longest ones on the map)  
  None top ski 210 m; None top walk 215 m; None bottom ski 115 m; None top ski 187 m; None bottom ski 57 m; None bottom walk 249 m; unnamed#1 ski 389 m; Ala - Pian Belfè (bottom) ski 115 m
- info: the resort's outline relation/3967501 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Ala - Pian Belfè
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs ala-di-stura
