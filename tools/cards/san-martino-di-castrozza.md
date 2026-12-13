# San Martino di Castrozza (san-martino-di-castrozza)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**65 runs (36 named, 44.0 km), 21 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 38 of 65 run pieces  
  not reachable: ['Castellazzo 1', 'Castellazzo 2', 'Castellazzo 3', 'Cimon', 'Col Verde', 'Ferrari I', 'Ferrari II', 'Fiamme Gialle', 'Paradiso 1', 'Paradiso 2', 'Raccordo Paradiso', 'Rolle 1', 'Rolle 2', 'Tiri Skiweg', 'unnamed#45', 'unnamed#46', 'unnamed#47', 'unnamed#49', 'unnamed#50', 'unnamed#52', 'unnamed#61', 'unnamed#62', 'unnamed#63']
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 47 m; unnamed#6 ski 196 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.7474, 46.2303, 11.8375, 46.2777] to [11.7415, 46.2275, 11.8433, 46.3116]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Cabinovia Colverde, Castellazzo, Cimon, Ferrari, Funivia Rosetta, Magic carpet, Paradiso, Prà Nasse, Rolle
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs san-martino-di-castrozza
