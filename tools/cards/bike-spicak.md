# Ski&Bike Špičák (bike-spicak)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**14 runs (7 named, 5.8 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 12 of 14 run pieces  
  not reachable: ['Weissova louka', 'unnamed#13']
- info: 3 joins made automatically (look at the longest ones on the map)  
  U zalomeného bottom ski 58 m; None bottom ski 104 m; None top ski 104 m
- info: audit: no rating: 1
- info: the resort's outline relation/13986976 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Sirotek I, Sirotek II, Tatrapoma, Weissova louka - dětský vlek
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs bike-spicak
