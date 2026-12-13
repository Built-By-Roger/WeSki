# Claviere (claviere)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**87 runs (44 named, 45.2 km), 10 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 82 of 87 run pieces  
  not reachable: ['100 alta', '100 alta tris', '100 alta variante', 'unnamed#3', 'unnamed#4']
- **LOOK**: 1 runs climb more than 12 m  
  92 tris 32 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  99 alta bottom walk 229 m; 99 bis alta bottom ski 107 m; 90 tris bottom ski 142 m; unnamed#15 ski 206 m; Rafuyel (bottom) ski 142 m
- info: audit: flat black: 1, overlap: 1, run climbs: 3, run missing: 1, stub: 4
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs claviere
