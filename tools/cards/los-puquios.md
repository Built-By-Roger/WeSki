# Los Puquios (los-puquios)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**16 runs (10 named, 5.5 km), 6 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Rodeo bottom ski 72 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (los-puquios: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs los-puquios
