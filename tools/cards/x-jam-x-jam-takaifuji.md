# X-JAM高井富士, X-JAM Takaifuji (x-jam-x-jam-takaifuji)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**15 runs (12 named, 8.1 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 14 of 15 run pieces  
  not reachable: ['unnamed#0']
- info: 1 joins made automatically (look at the longest ones on the map)  
  大波小波 bottom ski 42 m
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [138.406, 36.7904, 138.4311, 36.8061] to [138.3983, 36.7828, 138.4363, 36.8101]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs x-jam-x-jam-takaifuji
