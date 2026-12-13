# La Hoya (la-hoya)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (8 named, 10.4 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  La Luna 12 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Pista Principiantes ski 20 m; Pista Principiantes ski 15 m
- info: audit: run climbs: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 14 of 14 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (la-hoya: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs la-hoya
