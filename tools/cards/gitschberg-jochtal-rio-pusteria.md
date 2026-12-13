# Gitschberg Jochtal, Rio Pusteria (gitschberg-jochtal-rio-pusteria)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**50 runs (28 named, 32.9 km), 14 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 49 of 50 run pieces  
  not reachable: ['Mitterwiese']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Schilling top ski 50 m; Nesselwiese top ski 39 m; 21 bottom walk 98 m
- info: audit: lift missing: 1, no rating: 1, run climbs: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tasa
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gitschberg-jochtal-rio-pusteria
