# Schöneben - Belpiano, Schöneben (schoneben-belpiano-schoneben)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**58 runs (23 named, 27.6 km), 15 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name), Snowpark
- **LOOK**: reachable from the base: 57 of 59 run pieces  
  not reachable: ['13', 'Pofel']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Magic carpet (top) ski 128 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (1362338848, 109 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: dead end: 2, no rating: 2, stub: 1
- info: the resort's outline relation/9063556 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [10.4723, 46.7584, 10.5358, 46.8244] to [10.4655, 46.7521, 10.5423, 46.84]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Bergbahn Haideralm, Haideralm – Schöneben, Höllental, Magic carpet, Pofellift, Valatschlift
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs schoneben-belpiano-schoneben
