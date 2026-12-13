# Val Comelico - Padola (val-comelico-padola)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**33 runs (12 named, 24.7 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  II - Popera 16 m
- info: audit: run climbs: 2, run missing: 3, stub: 1
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [12.4042, 46.598, 12.4844, 46.6613] to [12.3716, 46.5948, 12.4891, 46.6875]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Campo Scuola, Col d'la Tenda, Magic carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 33 of 33 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (val-comelico-padola: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs val-comelico-padola
