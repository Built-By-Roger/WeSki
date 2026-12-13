# Cerro Castor (cerro-castor)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**49 runs (26 named, 33.6 km), 11 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  (no name), Terrain Park, Zorrito Gris
- **LOOK**: reachable from the base: 48 of 49 run pieces  
  not reachable: ['unnamed#47']
- **LOOK**: 1 runs climb more than 12 m  
  Gran Castor 68 m
- info: audit: no rating: 13, run climbs: 1, stub: 1
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (cerro-castor: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs cerro-castor
