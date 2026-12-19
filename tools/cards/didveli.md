# Didveli (didveli)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**24 runs (8 named, 14.9 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 23 of 24 run pieces  
  not reachable: ['Panorama 1']
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#19 walk 33 m; unnamed#16 ski 217 m
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (didveli: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs didveli
