# Skilifte Ibergeregg (skilifte-ibergeregg)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**19 runs (3 named, 14.4 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 12 of 19 run pieces  
  not reachable: ['Skisafari Laucherenstöckli-Ibergeregg', 'Skisafari Laucherenstöckli-Illgau']
- info: 6 joins made automatically (look at the longest ones on the map)  
  Skisafari Laucherenstöckli-Illgau top walk 161 m; Skisafari Laucherenstöckli-Illgau bottom walk 161 m; Skisafari Laucherenstöckli-Ibergeregg top ski 43 m; Skisafari Laucherenstöckli-Ibergeregg bottom ski 43 m; unnamed#9 ski 10 m; Skisafari Laucherenstöckli-Illgau ski 31 m
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Förderband, Luftseilbahn Illgau - St. Karl, Luftseilbahn Illgau-Ried, Überdachtes Förderband
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skilifte-ibergeregg
