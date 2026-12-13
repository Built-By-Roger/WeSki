# Vysoké Tatry - Tatranská Lomnica (vysoke-tatry-tatranska-lomnica)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**62 runs (10 named, 23.1 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 1 joins made automatically (look at the longest ones on the map)  
  Francúzska mulda top walk 407 m
- info: audit: overlap: 1
- info: the resort's outline relation/17245367 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Skalnaté pleso - Lomnický štít
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 62 of 62 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (vysoke-tatry-tatranska-lomnica: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs vysoke-tatry-tatranska-lomnica
