# Ozolkalns (ozolkalns)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (5 named, 2.4 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 5 shown runs rated by guess  
  Cīruļkalns, Garais kalns, Skolnieku kalns, Žagarkalns
- **LOOK**: reachable from the base: 6 of 9 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#2']
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#0 ski 23 m; Kamaniņu kalns ski 65 m
- info: audit: no rating: 5
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift, Surface lift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (ozolkalns: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs ozolkalns
