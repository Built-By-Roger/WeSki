# Rossfeld (rossfeld)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**20 runs (10 named, 8.5 km), 4 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 19 of 20 run pieces  
  not reachable: ['Verbindungspiste Zinken-Mautstelle Roßfeld']
- info: 3 joins made automatically (look at the longest ones on the map)  
  Verbindungspiste Zinken-Mautstelle Roßfeld bottom ski 66 m; None bottom ski 174 m; 1 ski 127 m
- info: audit: dead end: 1
- info: the resort's outline relation/3557915 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.0897, 47.6253, 13.1012, 47.6384] to [13.0485, 47.6208, 13.1085, 47.6576]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs rossfeld
