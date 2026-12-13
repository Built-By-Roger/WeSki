# Vogel (vogel)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**28 runs (7 named, 9.6 km), 8 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 1 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 23 of 29 run pieces  
  not reachable: ['unnamed#0', 'unnamed#1', 'unnamed#3', 'unnamed#4', 'unnamed#6', 'unnamed#7']
- info: 3 joins made automatically (look at the longest ones on the map)  
  None bottom ski 104 m; None top walk 185 m; unnamed#5 ski 389 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (967093132, 336 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: audit: lift missing: 1, no rating: 2
- info: the resort's outline relation/4576014 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: FOUND MORE: the resort reaches beyond its download box; the box was widened from [13.8183, 46.2434, 13.8473, 46.2783] to [13.8, 46.2309, 13.8662, 46.2832]
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Nihalka Vogel
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs vogel
