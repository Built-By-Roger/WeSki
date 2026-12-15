# Santa Caterina (santa-caterina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**51 runs (16 named, 24.6 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 43 of 51 run pieces  
  not reachable: ['Adler', 'Cevedale', 'Deborah Compagnoni', "Dell'Alpe", 'unnamed#34', 'unnamed#43', 'unnamed#48']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Ginepro bottom ski 60 m; Deborah Compagnoni bottom ski 52 m; unnamed#45 ski 320 m; unnamed#33 ski 9 m
- info: audit: no rating: 1
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs santa-caterina
