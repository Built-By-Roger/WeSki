# Nuova Lizzola (nuova-lizzola)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (13 named, 10.0 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 24 of 25 run pieces  
  not reachable: ['Campo scuola']
- info: 6 joins made automatically (look at the longest ones on the map)  
  Variante Turistica top ski 90 m; Turistica top ski 121 m; Turistica bottom ski 90 m; Agonistica alta top walk 94 m; Agonistica alta ski 145 m; Agonistica ski 43 m
- info: audit: run missing: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Campo scuola, Sponda Vaga
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs nuova-lizzola
