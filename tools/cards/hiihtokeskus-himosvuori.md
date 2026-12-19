# Hiihtokeskus Himosvuori (hiihtokeskus-himosvuori)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**23 runs (9 named, 9.0 km), 11 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 22 of 23 run pieces  
  not reachable: ['Länsiväylä']
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 67 m
- info: audit: dead end: 1, lift missing: 4, run missing: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [25.2899, 61.8719, 25.322, 61.886] to [25.2814, 61.8677, 25.3397, 61.8963]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs hiihtokeskus-himosvuori
