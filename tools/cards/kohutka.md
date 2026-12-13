# Kohútka (kohutka)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**10 runs (8 named, 6.4 km), 8 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 9 of 10 run pieces  
  not reachable: ['unnamed#9']
- info: the resort's outline relation/13986681 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [18.2228, 49.292, 18.2527, 49.3039] to [18.2158, 49.2873, 18.2596, 49.3166]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs kohutka
