# Bielmonte (bielmonte)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**43 runs (15 named, 20.8 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 runs climb more than 12 m  
  Pista Raccordo Buca di Forno 39 m; Pista Massaro 39 m; Pista Muschiera 202 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  None top ski 181 m
- info: audit: run climbs: 3
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 43 of 43 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (bielmonte: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs bielmonte
