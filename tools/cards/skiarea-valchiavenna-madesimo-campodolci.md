# Skiarea Valchiavenna Madesimo/Campodolcino (skiarea-valchiavenna-madesimo-campodolci)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**100 runs (39 named, 36.6 km), 10 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 92 of 100 run pieces  
  not reachable: ['Camosci', 'Canalone', 'Caurga', 'Marmotta', 'Reno Val di Lei', 'unnamed#92', 'unnamed#97']
- **LOOK**: 1 runs climb more than 12 m  
  Canalone 19 m
- info: 3 joins made automatically (look at the longest ones on the map)  
  None top ski 50 m; unnamed#85 ski 140 m; Caurga ski 259 m
- info: audit: dead end: 1, lift missing: 1, no rating: 3, run climbs: 1, stub: 1
- info: the resort's outline relation/3498299 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.3448, 46.408, 9.3835, 46.4442] to [9.3442, 46.407, 9.4271, 46.4487]
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiarea-valchiavenna-madesimo-campodolci
