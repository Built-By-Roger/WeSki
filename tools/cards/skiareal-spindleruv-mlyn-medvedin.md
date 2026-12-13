# Skiareál Špindlerův Mlýn - Medvědín (skiareal-spindleruv-mlyn-medvedin)

Built 2026-12-13 by tools/pipeline.py. Terrain: copernicus.

**27 runs (12 named, 11.8 km), 9 lifts. 3 things to look at.**

- **LOOK**: ratings NOT checked: not ready to go live  
  make tools/official/<id>.json (a feed if there is one, else the trail map: see docs/ADDING_MOUNTAINS.md)
- **LOOK**: 2 shown runs rated by guess  
  (no name)
- **LOOK**: reachable from the base: 26 of 27 run pieces  
  not reachable: ['unnamed#6']
- info: 1 joins made automatically (look at the longest ones on the map)  
  Vodovodní cesta bottom walk 104 m
- info: audit: lift missing: 2, no rating: 2, stub: 1
- info: the resort's outline relation/13943327 has no name or is not in the download: the build starts from the resort's lifts instead (include_ways)
- info: lifts fixed by rule (two-way gondola, or isolated: not joined to the rest): Přehradní, Surface lift, Svatý Petr – hřiště
- pass: 0 lift ends cannot be reached or cannot get back to the rest (the tests fail on this)
- pass: 0 runs climb more than 12 m
- **LOOK**: no mountain card made (Node.js v22.23.5): run node tools/mountain_cards.mjs skiareal-spindleruv-mlyn-medvedin
