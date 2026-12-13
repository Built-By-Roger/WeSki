# Großglockner Heiligenblut (groglockner-heiligenblut)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**47 runs (26 named, 43.8 km), 13 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 44 of 47 run pieces  
  not reachable: ['Schulwiese', 'Sector E Tauerntal', 'unnamed#4']
- **LOOK**: 1 runs climb more than 12 m  
  Sector E Tauerntal 44 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Sector F Tal-Runs bottom walk 223 m; Sector D Fleißalm ski 124 m; 11 ski 15 m
- info: audit: no rating: 2, run climbs: 2, run missing: 1, steep green: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.8318, 47.0341, 12.914, 47.0796] to [12.8099, 47.0301, 12.9201, 47.0841]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Ederfeld, Fleißbahn, Hochfleiß, Kidsworld, Schulwiese, Tunnelbahn Fleißalm
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs groglockner-heiligenblut
