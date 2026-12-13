# Cogne (cogne)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**7 runs (5 named, 6.3 km), 4 lifts. 1 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- info: the resort's outline relation/19452591 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.3506, 45.5855, 7.3712, 45.6102] to [7.3442, 45.5809, 7.3832, 45.6147]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Tapis roulant
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 7 of 7 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (cogne: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs cogne
