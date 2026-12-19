# Skigebiet Fontanella-Faschina (fontanella-faschina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**48 runs (18 named, 17.5 km), 6 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 47 of 53 run pieces  
  not reachable: ['Skiroute Hahnenkopf Nord', 'Skiroute Hahnenkopf Ost', 'Skiroute Hahnenkopf Süd', 'Verbindungsstück', 'unnamed#10']
- **LOOK**: 1 runs climb more than 12 m  
  3 Wannen 45 m
- info: 6 joins made automatically (look at the longest ones on the map)  
  unnamed#1 walk 79 m; unnamed#51 ski 391 m; unnamed#5 walk 203 m; Skiroute Hahnenkopf Ost ski 82 m; Skiroute Hahnenkopf Nord ski 50 m; Schluchtasattel ski 217 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1486882195, 4913 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1408431410, 330 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1442022274, 327 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1494412474, 219 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1486882196, 118 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 1, flat black: 2, run climbs: 2, stub: 2
- info: the resort's outline relation/19789327 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8752, 47.2653, 9.9123, 47.2769] to [9.8575, 47.2405, 9.9247, 47.2854]
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs fontanella-faschina
