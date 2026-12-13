# Artesina (artesina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**54 runs (28 named, 42.0 km), 13 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 6 shown runs rated by guess  
  (no name)
- info: 2 joins made automatically (look at the longest ones on the map)  
  None top ski 56 m; Magic carpet (bottom) ski 119 m
- info: audit: dead end: 1, no rating: 6
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.7279, 44.2238, 7.7813, 44.273] to [7.7226, 44.2203, 7.7963, 44.2771]
- pass: reachable from the base: 54 of 54 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (artesina: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs artesina
