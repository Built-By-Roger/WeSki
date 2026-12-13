# Mount Buller (mount-buller)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**103 runs (89 named, 48.1 km), 21 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  St Christopher's
- **LOOK**: 2 runs climb more than 12 m  
  Fanny's Finish 14 m; Home Trail 16 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  None top ski 66 m; Frenchmans top ski 83 m; Chute 1 top ski 46 m; Chute 2 top ski 46 m; Shakey Knees Access top ski 81 m; Dam Run walk 78 m
- info: audit: dead end: 1, flat black: 2, no rating: 1, run climbs: 2
- pass: reachable from the base: 103 of 103 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (mount-buller: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mount-buller
