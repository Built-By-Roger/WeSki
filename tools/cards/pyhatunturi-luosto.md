# Pyhätunturi - Luosto (pyhatunturi-luosto)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**55 runs (24 named, 22.4 km), 13 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 17 shown runs rated by guess  
  (no name), Kantakierto, Kantarinne, Keskisiirtymä, Välirinne
- **LOOK**: reachable from the base: 41 of 55 run pieces  
  not reachable: ['Aurinkorinne', 'Kantakierto', 'Kantarinne', 'Keskisiirtymä', 'Lustirinne', 'Patakuru', 'Välirinne', 'Yläsiirtymä', 'unnamed#11', 'unnamed#12', 'unnamed#13', 'unnamed#7']
- info: 4 joins made automatically (look at the longest ones on the map)  
  None top ski 65 m; None bottom ski 142 m; None top ski 50 m; unnamed#26 ski 41 m
- info: audit: no rating: 23
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Aurinkohissi, Kantahissi, Perhe- ja Lastenhissi, Surface lift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (pyhatunturi-luosto: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pyhatunturi-luosto
