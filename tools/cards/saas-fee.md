# Saas Fee (saas-fee)

Built 2026-12-13 by tools/pipeline.py. Terrain: swiss.

**98 runs (35 named, 49.5 km), 26 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Allalin (Sommer) 26 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  None bottom ski 85 m; unnamed#32 walk 146 m
- info: audit: no rating: 3, run climbs: 1, run missing: 1
- info: the resort's outline relation/3609152 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [7.8905, 46.0487, 7.9469, 46.1177] to [7.8794, 46.044, 7.9534, 46.1222]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Hannig, Surface lift
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 98 of 98 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (saas-fee: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs saas-fee
