# Buchensteinwand (Pillersee) (buchensteinwand-pillersee)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**24 runs (18 named, 18.5 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Abfahrt  Hochleiten Rot ski 41 m
- info: audit: no rating: 4
- pass: reachable from the base: 24 of 24 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (buchensteinwand-pillersee: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs buchensteinwand-pillersee
