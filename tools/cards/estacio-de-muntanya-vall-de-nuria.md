# Estació de muntanya Vall de Núria (estacio-de-muntanya-vall-de-nuria)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (11 named, 6.4 km), 7 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Funicular ski 4 m
- info: the resort's outline relation/3949536 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 20 of 20 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs estacio-de-muntanya-vall-de-nuria
