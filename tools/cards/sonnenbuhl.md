# Sonnenbühl (sonnenbuhl)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**7 runs (1 named, 1.3 km), 7 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 1 of 8 run pieces  
  not reachable: ['Steilhang', 'unnamed#1', 'unnamed#2', 'unnamed#4', 'unnamed#5', 'unnamed#6', 'unnamed#7']
- info: 1 joins made automatically (look at the longest ones on the map)  
  unnamed#1 ski 4 m
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (327581887, 401 m): OpenStreetMap: backcountry, no name (not a resort run)
- info: the resort's outline relation/9308008 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Skilift Genkingen, Skilift Undingen, Surface lift, Tellerlift Genkingen
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- pass: audit: nothing flagged
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sonnenbuhl
