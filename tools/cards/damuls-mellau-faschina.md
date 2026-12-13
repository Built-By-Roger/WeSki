# Skigebiet Damüls-Mellau-Faschina (damuls-mellau-faschina)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**200 runs (75 named, 93.4 km), 31 lifts. 4 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 4 shown runs rated by guess  
  Funsloipe, Parallelslalom, Speed-Strecke (Geschwindigkeitsmessung)
- **LOOK**: reachable from the base: 199 of 205 run pieces  
  not reachable: ['Skiroute Hahnenkopf Nord', 'Skiroute Hahnenkopf Ost', 'Skiroute Hahnenkopf Süd', 'Verbindungsstück', 'unnamed#119']
- **LOOK**: 2 runs climb more than 12 m  
  3 Wannen 45 m; Giebler Eck 16 m
- info: 18 joins made automatically (look at the longest ones on the map)  
  Skiweg top walk 139 m; 3 Wannen bottom walk 248 m; Talabfahrt Zufahrt bottom ski 111 m; Uga bottom ski 127 m; Halde bottom walk 93 m; None top walk 211 m; None bottom ski 128 m; Funsloipe bottom ski 100 m; None top ski 133 m; None bottom walk 127 m; unnamed#98 walk 79 m; Funsloipe ski 11 m; unnamed#167 ski 391 m; unnamed#111 walk 203 m; Skiroute Hahnenkopf Ost ski 82 m; Skiroute Hahnenkopf Nord ski 50 m; unnamed#104 ski 12 m; Schluchtasattel ski 217 m
- info: 5 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1486882195, 4913 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1408431410, 330 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1442022274, 327 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1494412474, 219 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1486882196, 118 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: flat black: 3, no rating: 4, run climbs: 3, run missing: 1, stub: 6
- info: the resort's outline relation/6940815 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [9.8515, 47.2653, 9.9123, 47.3501] to [9.8363, 47.2405, 9.9247, 47.3546]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Glatthorn, Guggernülli, Magic carpet, Stafelalpe, Übungslift Faschina, Übungslift Sunnegg
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- **LOOK**: no mountain card made (damuls-mellau-faschina: not made (page.waitForFunction: Timeout 120000ms exceeded.)): run node tools/mountain_cards.mjs damuls-mellau-faschina
