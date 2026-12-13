# Эльбрус, Elbrus (elbrus)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**25 runs (0 named, 9.6 km), 9 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 41 of 43 run pieces  
  not reachable: ['unnamed#3', 'unnamed#4']
- info: 2 joins made automatically (look at the longest ones on the map)  
  unnamed#15 ski 19 m; unnamed#39 ski 99 m
- info: 18 run pieces hidden (not on the resort's list and not a link)  
  (no name) (547073550, 1823 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (1314289787, 1807 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (10637464, 1389 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (10637534, 1110 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (266080836, 802 m): OpenStreetMap: backcountry, no name (not a resort run); (no name) (376366267, 777 m): OpenStreetMap: backcountry, no name (
- info: audit: dead end: 1, flat black: 1
- info: the resort's outline relation/6930862 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [42.4565, 43.2631, 42.49, 43.3069] to [42.4404, 43.2585, 42.4962, 43.3116]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs elbrus
