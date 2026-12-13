# Ski Apache (apache)

Built 2026-12-13 by tools/pipeline.py. Terrain: USGS NM_SouthEast_2018_D19 (gaps filled from NM RioHondo 2014, 10 m national elevation model (1/3 arc-second)).

**49 runs (44 named, 31.2 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 runs climb more than 12 m  
  Game Trail 12 m
- info: 1 joins made automatically (look at the longest ones on the map)  
  Upper Sierra Blanca ski 22 m
- info: audit: run climbs: 1
- info: the resort's outline relation/4640183 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [-105.8164, 33.3868, -105.7813, 33.4026] to [-105.8235, 33.3777, -105.776, 33.4075]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Apache Bowl Triple Chair #6
- pass: 0 shown runs rated by guess
- pass: reachable from the base: 49 of 49 run pieces
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs apache
