# Ski Juwel Alpbachtal-Wildschönau (juwel-alpbachtal-wildschonau)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**150 runs (32 named, 69.6 km), 22 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 149 of 150 run pieces  
  not reachable: ['unnamed#85']
- **LOOK**: 2 runs climb more than 12 m  
  Baumgarten 13 m; 1 14 m
- info: 8 joins made automatically (look at the longest ones on the map)  
  None top ski 53 m; None top ski 79 m; None top ski 62 m; None bottom ski 62 m; None bottom walk 97 m; None bottom walk 57 m; unnamed#19 ski 97 m; 3 ski 18 m
- info: audit: dead end: 1, no rating: 1, run climbs: 3, run missing: 1, stub: 1
- info: the resort's outline relation/14300493 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [11.9201, 47.3554, 12.0412, 47.4128] to [11.9099, 47.3447, 12.0478, 47.4299]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Böglerlift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (juwel-alpbachtal-wildschonau: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs juwel-alpbachtal-wildschonau
