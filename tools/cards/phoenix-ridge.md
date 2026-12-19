# Phoenix Ridge (phoenix-ridge)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (0 named, 3.2 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 10 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#6 ski 9 m
- info: audit: no rating: 10
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (phoenix-ridge: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs phoenix-ridge
