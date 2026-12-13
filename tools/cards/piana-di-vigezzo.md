# Piana di Vigezzo (piana-di-vigezzo)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**17 runs (11 named, 9.3 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Arvogno 13 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Arvogno bottom walk 88 m
- info: audit: lift missing: 1, run climbs: 1, steep green: 1
- info: the resort's outline relation/6908395 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [8.4729, 46.1356, 8.4996, 46.1766] to [8.4459, 46.1311, 8.5072, 46.1811]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Funivia Prestinone - La Piana (rides both ways)
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 17 of 17 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (piana-di-vigezzo: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs piana-di-vigezzo
