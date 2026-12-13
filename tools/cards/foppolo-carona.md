# Foppolo-Carona (foppolo-carona)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**32 runs (14 named, 16.3 km), 12 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Pitarocca B ski 41 m
- info: the resort's outline relation/9442251 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Alpe Soliva, Bimby, Carisole - Conca Nevosa, Funivia ENEL Carona - Pian Casere, Funivia ENEL Carona - Sardegnana, Magic carpet, Paese - Piazzale Alberghi
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs foppolo-carona
