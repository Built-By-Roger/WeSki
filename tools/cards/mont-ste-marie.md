# Mont Ste. Marie (mont-ste-marie)

Built 2026-12-13 by tools/pipeline.py. Terrain: canada.

**32 runs (28 named, 18.0 km), 3 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  Bypass
- info: audit: dead end: 1, no rating: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-75.8839, 45.9244, -75.8453, 45.9509] to [-75.898, 45.92, -75.8443, 45.9548]
- pass: reachable from the base: 32 of 32 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (mont-ste-marie: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs mont-ste-marie
