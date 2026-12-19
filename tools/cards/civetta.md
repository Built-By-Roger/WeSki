# Ski Civetta (civetta)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**97 runs (51 named, 53.6 km), 28 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 96 of 97 run pieces  
  not reachable: ['Santa Fosca']
- info: audit: run climbs: 1, stub: 1
- info: the resort's outline relation/9752774 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Santa Fosca
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (civetta: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs civetta
