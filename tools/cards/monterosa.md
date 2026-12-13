# Monterosa Ski (monterosa)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**110 runs (51 named, 71.5 km), 29 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 106 of 110 run pieces  
  not reachable: ['Baby Wold', 'Wold 1', 'Wold 2']
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 68 m; Alagna bottom ski 154 m; Del Bosco walk 46 m
- info: audit: dead end: 1, run climbs: 1
- info: the resort's outline relation/12402754 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.7276, 45.8288, 7.9453, 45.8932] to [7.7206, 45.8213, 7.9518, 45.8977]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Alpe Ostafa - Colle Sarezza II, Baby wold, Champoluc - Crest, Crest - Alpe Ostafa III, Fontaney 1, Fontaney 2, Funivia Passo dei Salati-Punta Indren, Lago Ciarcerio - Belvedere, Wold 1, Wold 2
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs monterosa
