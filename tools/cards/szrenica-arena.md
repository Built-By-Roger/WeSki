# Szrenica Ski Arena (szrenica-arena)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (6 named, 13.2 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 shown runs rated by guess  
  (no name), FIS, Szrenica Ski Arena
- info: 4 joins made automatically (look at the longest ones on the map)  
  None top ski 128 m; None bottom ski 104 m; Świąteczny Kamień (bottom) ski 137 m; Surface lift (top) ski 127 m
- info: audit: dead end: 1, no rating: 3
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [15.4937, 50.7882, 15.5279, 50.8211] to [15.4866, 50.7837, 15.5351, 50.8284]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hala Szrenicka I, Hala Szrenicka II
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs szrenica-arena
