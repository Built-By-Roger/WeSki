# Bugnenets-Savagnières (bugnenets-savagnieres)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**19 runs (0 named, 15.9 km), 10 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: 2 joins made automatically (look at the longest ones on the map)  
  Magic carpet (top) ski 148 m; Petit-Marmet (bottom) ski 139 m
- info: the resort's outline relation/9387991 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.0011, 47.1154, 7.0313, 47.1303] to [6.9929, 47.1066, 7.0416, 47.1425]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Petit-Marmet, Plan-Marmet
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 19 of 19 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (bugnenets-savagnieres: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs bugnenets-savagnieres
