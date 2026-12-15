# Silichy (silichy)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**11 runs (10 named, 3.5 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  1: Трасса 1Б
- info: audit: no rating: 2
- info: the resort's outline way/305737721 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Вейк-парк
- pass: reachable from the base: 11 of 11 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (silichy: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs silichy
