# Gérardmer (gerardmer)

Built 2026-12-13 by tools/pipeline.py. Terrain: ign.

**68 runs (21 named, 22.8 km), 18 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 21, run missing: 1, stub: 5
- pass: reachable from the base: 68 of 68 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (gerardmer: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs gerardmer
