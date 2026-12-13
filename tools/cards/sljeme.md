# Sljeme (sljeme)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**9 runs (4 named, 3.4 km), 5 lifts. 2 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: reachable from the base: 0 of 10 run pieces  
  not reachable: ['Bijela livada', 'Crveni spust', 'Plavi spust', 'Zeleni spust', 'unnamed#2', 'unnamed#7', 'unnamed#8', 'unnamed#9']
- info: 1 run pieces hidden (not on the resort's list and not a link)  
  (no name) (668047274, 71 m): OpenStreetMap: private
- info: audit: run missing: 1
- info: the resort's outline relation/3908684 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Surface lift, Žičara Sljeme
- pass: 0 shown runs rated by guess
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs sljeme
