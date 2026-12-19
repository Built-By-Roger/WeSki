# Pralognan-la-Vanoise (pralognan-la-vanoise)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**77 runs (24 named, 25.3 km), 12 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 75 of 77 run pieces  
  not reachable: ['Poucet']
- **LOOK**: 1 runs climb more than 12 m  
  Combe 15 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 95 m; None top ski 67 m
- info: audit: flat black: 1, run climbs: 1, stub: 7
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Poucet
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (pralognan-la-vanoise: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs pralognan-la-vanoise
