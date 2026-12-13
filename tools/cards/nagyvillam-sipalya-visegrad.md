# Nagyvillám Sípálya Visegrád (nagyvillam-sipalya-visegrad)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (1 named, 1.5 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 10 of 10 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (nagyvillam-sipalya-visegrad: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs nagyvillam-sipalya-visegrad
