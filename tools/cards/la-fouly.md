# La Fouly (la-fouly)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**23 runs (13 named, 10.2 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  La Petite Combe ski 40 m
- info: audit: overlap: 1, stub: 1
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 23 of 23 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (la-fouly: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs la-fouly
