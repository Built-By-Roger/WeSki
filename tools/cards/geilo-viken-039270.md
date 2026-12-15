# Ski Geilo (geilo-viken-039270)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**67 runs (43 named, 33.1 km), 20 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 49 of 67 run pieces  
  not reachable: ['Asleløypa', 'Bjødnaløypa', 'Bjødnastigen', 'Davidløypa', 'Eivaløypa', 'Eventyrløypa', 'Guroløypa', 'Hallingen', 'Kikutløypa', 'Randiløypa', 'Toneløypa', 'Trollbakken', 'Trollklubben', 'Vestlialøypa', 'unnamed#16', 'unnamed#66']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Hufseheisen (bottom) ski 117 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bjødnaheisen, Hufseheisen, Kikutheisen Express, Magic carpet, Toppheisen, Trollheisen, Trollklubben, Vestliheisen Express
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs geilo-viken-039270
