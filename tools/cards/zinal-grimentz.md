# Zinal / Grimentz (zinal-grimentz)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**115 runs (52 named, 78.1 km), 23 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: 1 runs climb more than 12 m  
  Tsa supérieure 21 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Tsa supérieure bottom ski 69 m; Chamois bottom walk 159 m
- info: audit: dead end: 1, flat black: 5, no rating: 1, run climbs: 3, run missing: 1, stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.5166, 46.1233, 7.6322, 46.1977] to [7.512, 46.1198, 7.637, 46.2379]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: reachable from the base: 115 of 115 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (zinal-grimentz: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs zinal-grimentz
