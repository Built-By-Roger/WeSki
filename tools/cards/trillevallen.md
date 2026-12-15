# Trillevallen (trillevallen)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**40 runs (20 named, 15.9 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 1, stub: 1
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: reachable from the base: 40 of 40 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (trillevallen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs trillevallen
