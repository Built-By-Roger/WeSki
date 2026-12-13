# Folgaria, Area sciistica Folgaria (folgaria-sciistica-folgaria)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**77 runs (39 named, 46.0 km), 32 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: audit: no rating: 1, run climbs: 1, stub: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Baby Coston
- pass: reachable from the base: 77 of 77 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (folgaria-sciistica-folgaria: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs folgaria-sciistica-folgaria
