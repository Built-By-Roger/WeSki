# Porters (porters)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (20 named, 13.8 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 24 of 25 run pieces  
  not reachable: ['Dome Face']
- info: 4 joins made automatically (look at the longest ones on the map)  
  Solitude bottom ski 101 m; Lauries top ski 115 m; Don't Miss top walk 213 m; Solitude ski 50 m
- info: audit: flat black: 1, run climbs: 1
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (porters: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs porters
