# 網張温泉スキー場, Amihari Onsen (amihari-onsen)

Built 2026-12-13 by tools/pipeline.py. Terrain: gsi.

**16 runs (0 named, 7.9 km), 5 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 16 of 16 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (amihari-onsen: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs amihari-onsen
