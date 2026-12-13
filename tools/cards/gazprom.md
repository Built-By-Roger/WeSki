# Газпром, Gazprom (gazprom)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**60 runs (41 named, 43.1 km), 23 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  G->H, траверс на F
- **LOOK**: reachable from the base: 54 of 60 run pieces  
  not reachable: ['B52', 'Juventa', 'unnamed#30', 'unnamed#35', 'Детский склон']
- **LOOK**: 1 runs climb more than 12 m  
  траверс на F 14 m
- info: 14 joins made automatically (look at the longest ones on the map)  
  Triton top ski 138 m; Alpika top ski 138 m; Аибга top walk 127 m; 1 bottom ski 247 m; 12 bottom walk 148 m; 12 top ski 144 m; 11 bottom ski 144 m; Траверс на B top ski 44 m; B52 bottom ski 48 m; траверс на F top ski 44 m; Primavera walk 215 m; траверс на F ski 222 m; B52 walk 77 m; 12 ski 254 m
- info: audit: dead end: 2, no rating: 2, run climbs: 3
- info: the resort's outline relation/6929818 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [40.2765, 43.6274, 40.3538, 43.7103] to [40.2703, 43.6138, 40.3603, 43.7149]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): 3S-канатная дорога Псехако II-A3 (rides both ways), A (rides both ways), A1 (rides both ways), Lift (rides both ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift, Детский подъемник
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs gazprom
