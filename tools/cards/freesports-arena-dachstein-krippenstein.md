# Freesports Arena Dachstein Krippenstein (freesports-arena-dachstein-krippenstein)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (5 named, 18.0 km), 9 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 17 of 25 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#14', 'unnamed#2', 'unnamed#3', 'unnamed#4', 'unnamed#5', 'unnamed#6']
- **LOOK**: 1 runs climb more than 12 m  
  Skiabfahrt Krippenstein - Gjaidalm 17 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#2 ski 161 m
- info: audit: dead end: 1, run climbs: 5, stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.6651, 47.5118, 13.7209, 47.5522] to [13.6113, 47.4937, 13.726, 47.5553]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Gjaidalm
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs freesports-arena-dachstein-krippenstein
