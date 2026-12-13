# Montgenèvre (montgenevre)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**132 runs (54 named, 68.3 km), 24 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 129 of 132 run pieces  
  not reachable: ['99 bis bassa', '99 tris']
- info: 6 joins made automatically (look at the longest ones on the map)  
  99 Golf bottom ski 45 m; 100 alta bis bottom walk 58 m; 99 ski 338 m; Montquitaine walk 120 m; 99 tris ski 252 m; 100 alta bis ski 214 m
- info: audit: flat black: 1, no rating: 1, run missing: 1, stub: 3
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (montgenevre: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs montgenevre
