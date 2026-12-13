# Evolène (evolene)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**31 runs (18 named, 21.9 km), 5 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 29 of 31 run pieces  
  not reachable: ['Bleue Télésiège', 'Le Pont']
- **LOOK**: 1 runs climb more than 12 m  
  Les Arpilles 16 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  Retour Les Arpilles top ski 187 m; Rouge télésiège top ski 146 m; Les Arpilles ski 13 m
- info: audit: dead end: 1, flat black: 1, run climbs: 2, run missing: 4
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs evolene
