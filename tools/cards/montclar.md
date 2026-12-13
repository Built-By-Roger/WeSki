# Montclar (montclar)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**47 runs (24 named, 23.9 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 45 of 47 run pieces  
  not reachable: ['Dalles', 'Sagnes']
- info: 5 joins made automatically (look at the longest ones on the map)  
  Maisonettes top ski 51 m; Marmottes bottom ski 62 m; None top walk 85 m; Gabelle ski 19 m; Belvédère ski 151 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Dormillouse
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs montclar
