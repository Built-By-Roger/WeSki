# Красная Глинка (Krasnaya Glinka) (krasnaya-glinka)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**12 runs (10 named, 5.6 km), 8 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  9 top ski 38 m; 8 ski 85 m
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 12 of 12 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (krasnaya-glinka: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs krasnaya-glinka
