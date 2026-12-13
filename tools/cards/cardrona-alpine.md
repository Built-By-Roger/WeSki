# Cardrona Alpine (cardrona-alpine)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**77 runs (65 named, 40.5 km), 10 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 75 of 77 run pieces  
  not reachable: ['Mr. Anderson', 'WTC']
- **LOOK**: 1 runs climb more than 12 m  
  Big Willow's 25 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Shady Lady top walk 212 m; Secret Bowl top walk 74 m
- info: audit: no rating: 1, run climbs: 1
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (cardrona-alpine: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs cardrona-alpine
