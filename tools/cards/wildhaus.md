# Wildhaus (wildhaus)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**50 runs (15 named, 30.7 km), 9 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: audit: flat black: 1, run climbs: 1
- info: the resort's outline relation/12018854 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.3328, 47.1563, 9.3556, 47.2029] to [9.3178, 47.1518, 9.445, 47.2076]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Magic carpet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 50 of 50 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (wildhaus: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs wildhaus
