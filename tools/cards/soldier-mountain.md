# Soldier Mountain (soldier-mountain)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS ID_SouthernID_2018_D19 (gaps filled from ID FEMAHQ 2018, 10 m national elevation model (1/3 arc-second)).

**48 runs (41 named, 27.4 km), 3 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 44 of 48 run pieces  
  not reachable: ['Bridge Creek', 'Die Hard', 'Goonies Ridge', 'Nakatomi Plaze']
- **LOOK**: 1 runs climb more than 12 m  
  Pio Bowl 18 m
- info: 4 joins made automatically (look at the longest ones on the map)  
  Bridge Creek bottom ski 268 m; Atomic bottom walk 114 m; Coaster bottom walk 132 m; Goonies Ridge bottom walk 164 m
- info: audit: dead end: 2, run climbs: 3
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-114.8577, 43.4795, -114.8247, 43.5] to [-114.8719, 43.4675, -114.8161, 43.5034]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bird's Eye
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs soldier-mountain
