# Broken River (broken-river)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**29 runs (2 named, 14.4 km), 6 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 22 of 29 run pieces  
  not reachable: ['unnamed#22', 'unnamed#23', 'unnamed#24', 'unnamed#25', 'unnamed#26', 'unnamed#27', 'unnamed#28']
- info: 10 joins made automatically (look at the longest ones on the map)  
  None top ski 84 m; None top ski 115 m; None top ski 151 m; None top walk 84 m; None top walk 122 m; None top ski 46 m; None top ski 46 m; None top walk 233 m; unnamed#20 ski 375 m; unnamed#21 ski 240 m
- info: audit: dead end: 1, run climbs: 2
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Ridge Tow
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (broken-river: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs broken-river
