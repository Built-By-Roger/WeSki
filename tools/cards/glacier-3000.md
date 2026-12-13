# Glacier 3000 (glacier-3000)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**33 runs (17 named, 29.1 km), 19 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 3 runs climb more than 12 m  
  Tsanfleuron 17 m; Combe d'Audon 28 m; 100 Reusch 22 m
- info: 5 joins made automatically (look at the longest ones on the map)  
  Tsanfleuron top ski 170 m; None top walk 136 m; 100 Reusch top ski 114 m; Tsanfleuron ski 95 m; Dôme (top) ski 133 m
- info: audit: flat black: 2, run climbs: 4, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 33 of 33 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (glacier-3000: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs glacier-3000
