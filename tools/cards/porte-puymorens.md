# Porté-Puymorens (porte-puymorens)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**26 runs (26 named, 26.5 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Martin Bonis 32 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Le Planeil ski 22 m
- info: audit: lift missing: 2, run climbs: 1, run missing: 1
- info: the resort's outline relation/2935724 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [1.765, 42.5385, 1.8282, 42.5587] to [1.7586, 42.5322, 1.8345, 42.567]
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 26 of 26 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs porte-puymorens
