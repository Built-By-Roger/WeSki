# Area Sciistica Abetone (sciistica-abetone)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**99 runs (51 named, 55.1 km), 18 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 93 of 99 run pieces  
  not reachable: ['2 - Campolino 2', 'Azzurra', 'Campolino 1', 'Rossa', 'Sassi Scritti', 'Sciovia Rossa']
- **LOOK**: 1 runs climb more than 12 m  
  Raccordo Riva-Stucchi 14 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Nera top walk 44 m; Azzurra bottom ski 85 m; Fariola 1 ski 370 m
- info: audit: run climbs: 1, stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.6187, 44.1137, 10.6887, 44.1563] to [10.6132, 44.1018, 10.6943, 44.1608]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Ca' del Cucco - Pulicchio
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sciistica-abetone
