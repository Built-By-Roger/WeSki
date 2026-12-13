# Eagle Point (eagle-point)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS UT_StatewideCenSouth_2020_A20 (gaps filled from UT_StatewideKane_2020_A20, UT Southern B1 2018, 10 m national elevation model (1/3 arc-second)).

**44 runs (38 named, 23.3 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Paiute Crossing 18 m
- info: 2 joins made automatically (look at the longest ones on the map)  
  Donner's Descent bottom ski 139 m; Missing Link bottom walk 134 m
- info: audit: lift missing: 1, run climbs: 1
- info: the resort's outline relation/5671444 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-112.3905, 38.3095, -112.3647, 38.3394] to [-112.401, 38.3012, -112.3566, 38.3442]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Monarch, Skyline
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 44 of 44 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs eagle-point
