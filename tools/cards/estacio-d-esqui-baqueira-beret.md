# Estació d'Esquí Baqueira-Beret (estacio-d-esqui-baqueira-beret)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**174 runs (130 named, 153.8 km), 36 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Colhet de Marimanha 17 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Garia ski 93 m; Arríu dera Serra ski 3 m
- info: audit: overlap: 1, run climbs: 2, stub: 1
- info: the resort's outline relation/2924735 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [0.9304, 42.6479, 1.0037, 42.7407] to [0.9243, 42.6416, 1.0139, 42.7456]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): TS Esquirós
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 174 of 174 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs estacio-d-esqui-baqueira-beret
